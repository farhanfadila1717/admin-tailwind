import { ref } from 'vue'

/* ---------- Types ---------- */

export interface AgentEvent {
    event_id: string
    execution_id: string
    sequence: number
    event_type: string
    created_at: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any
}

export type StepStatus = 'running' | 'completed' | 'failed'

export interface ThinkingStep {
    kind: 'thinking'
    id: string
    text: string
    status: StepStatus
}

export interface ToolStep {
    kind: 'tool'
    id: string // tool_call_id
    name: string
    args: Record<string, unknown>
    result?: Record<string, unknown>
    error?: string
    status: StepStatus
    startedAt: number
    durationMs?: number
}

export type Step = ThinkingStep | ToolStep

export interface Turn {
    id: string
    userText: string
    executionId?: string
    steps: Step[]
    message: { id: string; content: string; streaming: boolean; finishReason?: string } | null
    usage?: { input: number; output: number; total: number }
    status: 'running' | 'completed' | 'failed' | 'stopped'
    error?: string
    startedAt?: number
    completedAt?: number
}

export interface AgentChatOptions {
    url?: string
    headers?: () => Record<string, string>
    buildBody?: (text: string) => unknown
    /** Full control over the request (e.g. start an execution, then subscribe). Must return the SSE Response. */
    request?: (text: string, signal: AbortSignal) => Promise<Response>
}

/* ---------- Helpers ---------- */

// Timestamps carry nanoseconds (".642412021Z"); trim to milliseconds so every browser parses them.
const toMs = (iso: string) => Date.parse(iso.replace(/(\.\d{3})\d+/, '$1'))

/** Yields the payload of each SSE "data:" event. Works with fetch, so POST + auth headers are possible. */
async function* readSSE(res: Response): AsyncGenerator<string> {
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, '\n')
        let idx: number
        while ((idx = buffer.indexOf('\n\n')) >= 0) {
            const block = buffer.slice(0, idx)
            buffer = buffer.slice(idx + 2)
            const data = block
                .split('\n')
                .filter((l) => l.startsWith('data:'))
                .map((l) => l.slice(5).replace(/^ /, ''))
                .join('\n')
            if (data) yield data
        }
    }
}

function settleThinking(turn: Turn) {
    for (const s of turn.steps) if (s.kind === 'thinking' && s.status === 'running') s.status = 'completed'
}

/** Applies one stream event to a turn. */
function apply(turn: Turn, e: AgentEvent) {
    const d = e.data ?? {}
    switch (e.event_type) {
        case 'execution.started':
            turn.executionId = e.execution_id
            turn.startedAt = toMs(e.created_at)
            break

        case 'message.started':
            turn.message = { id: d.message_id, content: '', streaming: true }
            break

        case 'agent.thinking':
            settleThinking(turn)
            turn.steps.push({ kind: 'thinking', id: e.event_id, text: d.message, status: 'running' })
            break

        case 'tool.started':
            settleThinking(turn)
            turn.steps.push({
                kind: 'tool',
                id: d.tool_call_id,
                name: d.tool_name,
                args: d.arguments ?? {},
                status: 'running',
                startedAt: toMs(e.created_at),
            })
            break

        case 'tool.completed':
        case 'tool.failed': {
            const step = turn.steps.find((s): s is ToolStep => s.kind === 'tool' && s.id === d.tool_call_id)
            if (step) {
                step.status = e.event_type === 'tool.failed' ? 'failed' : 'completed'
                step.result = d.result
                step.error = typeof d.error === 'string' ? d.error : d.error?.message
                step.durationMs = toMs(e.created_at) - step.startedAt
            }
            break
        }

        case 'message.delta':
            settleThinking(turn)
            if (!turn.message) turn.message = { id: d.message_id, content: '', streaming: true }
            turn.message.content += d.delta
            break

        case 'message.completed': {
            if (turn.message) {
                turn.message.streaming = false
                turn.message.finishReason = d.finish_reason
            }
            const input = d.usage?.input_tokens ?? 0
            const output = d.usage?.output_tokens ?? 0
            turn.usage = { input, output, total: input + output }
            break
        }

        case 'execution.completed':
            settleThinking(turn)
            turn.status = 'completed'
            turn.completedAt = toMs(e.created_at)
            if (d.usage?.total_tokens) {
                turn.usage = { input: 0, output: 0, ...turn.usage, total: d.usage.total_tokens }
            }
            break

        case 'execution.failed':
        case 'error':
            turn.status = 'failed'
            turn.completedAt = toMs(e.created_at)
            turn.error = d.error?.message ?? d.message ?? 'The agent could not finish this request.'
            break
    }
}

/* ---------- Composable ---------- */

export function useAgentChat(options: AgentChatOptions) {
    const turns = ref<Turn[]>([])
    const isStreaming = ref(false)
    let controller: AbortController | null = null

    async function send(text: string) {
        const content = text.trim()
        if (!content || isStreaming.value) return

        turns.value.push({
            id: crypto.randomUUID(),
            userText: content,
            steps: [],
            message: null,
            status: 'running',
        })
        // Take the reactive proxy so every mutation below re-renders the UI
        const turn = turns.value[turns.value.length - 1]

        controller = new AbortController()
        isStreaming.value = true
        let lastSequence = 0

        try {
            const res = options.request
                ? await options.request(content, controller.signal)
                : await fetch(options.url!, {
                    method: 'POST',
                    signal: controller.signal,
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'text/event-stream',
                        ...options.headers?.(),
                    },
                    body: JSON.stringify(options.buildBody ? options.buildBody(content) : { input: content }),
                })
            if (!res.ok || !res.body) throw new Error(`Request failed (${res.status})`)

            for await (const raw of readSSE(res)) {
                if (raw === '[DONE]') break
                let event: AgentEvent
                try {
                    event = JSON.parse(raw)
                } catch {
                    continue // ignore malformed frames
                }
                if (event.sequence <= lastSequence) continue // drop duplicates / replays
                lastSequence = event.sequence
                apply(turn, event)
            }

            if (turn.status === 'running') {
                turn.status = 'failed'
                turn.error = 'The connection closed before the agent finished.'
            }
        } catch (err) {
            if ((err as Error)?.name === 'AbortError') {
                turn.status = 'stopped'
            } else {
                turn.status = 'failed'
                turn.error = (err as Error)?.message ?? 'Something went wrong.'
            }
        } finally {
            settleThinking(turn)
            if (turn.message) turn.message.streaming = false
            isStreaming.value = false
            controller = null
        }
    }

    const stop = () => controller?.abort()

    return { turns, isStreaming, send, stop }
}