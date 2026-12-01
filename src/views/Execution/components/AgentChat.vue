<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useAgentChat, type Turn } from '@/composables/useAgentChat'
import AgentSteps from './AgentSteps.vue'
// Adjust these imports to your project
import Input from '@/components/ui/input/Input.vue'
import Button from '@/components/ui/button/Button.vue'
import SendIcon from '@/icons/layout/SendIcon.vue'


const props = defineProps<{
    url?: string // SSE endpoint (POST). Not needed when you pass `request`
    headers?: () => Record<string, string> // e.g. () => ({ Authorization: `Bearer ${token}` })
    buildBody?: (text: string) => unknown // custom POST body
    request?: (text: string, signal: AbortSignal) => Promise<Response> // custom flow, returns the SSE Response
    agentLabel?: string
}>()

const { turns, isStreaming, send, stop } = useAgentChat({
    url: props.url ?? '',
    headers: props.headers,
    buildBody: props.buildBody,
    request: props.request,
})

const draft = ref('')
const scroller = ref<HTMLElement | null>(null)
let stick = true // only auto-scroll while the person is at the bottom

const onScroll = () => {
    const el = scroller.value
    if (el) stick = el.scrollHeight - el.scrollTop - el.clientHeight < 80
}

const submit = async () => {
    const text = draft.value
    if (!text.trim() || isStreaming.value) return
    draft.value = ''
    stick = true
    await send(text)
}

const signature = computed(() => {
    const t = turns.value[turns.value.length - 1]
    return t ? `${t.steps.length}|${t.message?.content.length ?? 0}|${t.status}` : ''
})
watch(signature, async () => {
    if (!stick) return
    await nextTick()
    scroller.value?.scrollTo({ top: scroller.value.scrollHeight })
})
watch(() => turns.value.length, async () => {
    await nextTick()
    scroller.value?.scrollTo({ top: scroller.value.scrollHeight })
})

const elapsed = (t: Turn) => (t.startedAt && t.completedAt ? t.completedAt - t.startedAt : undefined)
const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`)
const num = (n: number) => n.toLocaleString('en-US')

/* Tiny safe markdown renderer: escapes HTML first, then supports ###, - lists, **bold**, `code`. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s: string) =>
    esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>')

function renderMarkdown(src: string) {
    const out: string[] = []
    let list = false
    for (const line of src.split('\n')) {
        const t = line.trim()
        if (/^[-*] /.test(t)) {
            if (!list) {
                out.push('<ul>')
                list = true
            }
            out.push(`<li>${inline(t.slice(2))}</li>`)
            continue
        }
        if (list) {
            out.push('</ul>')
            list = false
        }
        if (!t || /^#{1,4}$/.test(t)) continue // blank line, or a heading marker still waiting for its text
        const h = /^#{1,4}\s+(.*)$/.exec(t)
        out.push(h ? `<h3>${inline(h[1])}</h3>` : `<p>${inline(t)}</p>`)
    }
    if (list) out.push('</ul>')
    return out.join('')
}
</script>

<template>
    <section
        class="flex h-[600px] flex-col rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <!-- Conversation -->
        <div ref="scroller" class="flex-1 space-y-8 overflow-y-auto p-5" @scroll="onScroll">
            <p v-if="!turns.length" class="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
                Ask the agent anything. Its reasoning and tool calls show up here while it works.
            </p>

            <div v-for="turn in turns" :key="turn.id" class="space-y-5">
                <!-- User message -->
                <div class="flex justify-end">
                    <div
                        class="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-brand-500 px-4 py-3 text-sm text-white sm:max-w-xl">
                        {{ turn.userText }}
                    </div>
                </div>

                <!-- Agent response -->
                <div class="flex items-start gap-3">
                    <div
                        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600 dark:bg-white/5 dark:text-gray-300">
                        AI
                    </div>

                    <div class="min-w-0 max-w-[90%] flex-1 space-y-3 sm:max-w-2xl">
                        <p class="text-xs text-gray-500 dark:text-gray-400">{{ agentLabel ?? 'Agent' }}</p>

                        <!-- Thinking + tool calls -->
                        <AgentSteps v-if="turn.steps.length || (turn.status === 'running' && !turn.message)"
                            :steps="turn.steps" :running="turn.status === 'running' && !turn.message?.content"
                            :duration-ms="elapsed(turn)" />

                        <!-- Streaming answer -->
                        <div v-if="turn.message?.content"
                            class="md break-words rounded-2xl rounded-tl-sm bg-gray-100 px-4 py-3 text-sm leading-relaxed text-gray-800 dark:bg-white/5 dark:text-white/90"
                            v-html="renderMarkdown(turn.message.content)"></div>

                        <p v-if="turn.message?.streaming"
                            class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500"></span>
                            Writing…
                        </p>

                        <!-- Stopped / error -->
                        <p v-if="turn.status === 'stopped'" class="text-xs text-gray-500 dark:text-gray-400">
                            Stopped. The answer above is incomplete.
                        </p>
                        <div v-if="turn.status === 'failed'"
                            class="rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-500"
                            role="alert">
                            {{ turn.error }}
                        </div>

                        <!-- Usage -->
                        <p v-if="turn.status === 'completed' && turn.usage"
                            class="text-xs text-gray-500 dark:text-gray-400">
                            <template v-if="turn.usage.input">{{ num(turn.usage.input) }} in, {{ num(turn.usage.output)
                                }} out, </template>
                            {{ num(turn.usage.total) }} tokens
                            <template v-if="elapsed(turn)"> in {{ fmtMs(elapsed(turn)!) }}</template>
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Input bar -->
        <div class="flex gap-2 border-t border-gray-200 p-4 dark:border-gray-800">
            <Input v-model="draft" type="text" class="grow" :disabled="isStreaming" placeholder="Type message here"
                @keydown.enter.prevent="submit" />
            <Button v-if="!isStreaming" aria-label="Send message" @click="submit">
                <SendIcon />
            </Button>
            <Button v-else aria-label="Stop response" @click="stop">
                <svg class="h-4 w-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <rect x="3" y="3" width="10" height="10" rx="2" />
                </svg>
            </Button>
        </div>
    </section>
</template>

<style scoped>
.md :deep(h3) {
    margin: 1rem 0 0.25rem;
    font-size: 0.95rem;
    font-weight: 600;
}

.md :deep(h3:first-child) {
    margin-top: 0;
}

.md :deep(p) {
    margin: 0.25rem 0;
}

.md :deep(ul) {
    margin: 0.25rem 0;
    padding-left: 1.25rem;
    list-style: disc;
}

.md :deep(code) {
    padding: 0 0.25rem;
    border-radius: 0.25rem;
    font-size: 0.85em;
    background: rgba(127, 127, 127, 0.15);
}
</style>