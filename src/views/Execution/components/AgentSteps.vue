<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Step, ToolStep } from '@/composables/useAgentChat'

const props = defineProps<{ steps: Step[]; running: boolean; durationMs?: number }>()

// Open while the agent works, fold away once it is done (the person can reopen it)
const open = ref(true)
watch(
    () => props.running,
    (r) => {
        if (!r) open.value = false
    },
)

const humanize = (s: string) => {
    const t = s.replace(/_/g, ' ')
    return t.charAt(0).toUpperCase() + t.slice(1)
}
const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`)

const toolCount = computed(() => props.steps.filter((s) => s.kind === 'tool').length)

const headline = computed(() => {
    if (props.running) {
        const last = props.steps[props.steps.length - 1]
        if (!last) return 'Starting…'
        return last.kind === 'tool' ? `Running ${humanize(last.name).toLowerCase()}…` : 'Thinking…'
    }
    const parts = [props.durationMs ? `Worked for ${fmtMs(props.durationMs)}` : 'Finished']
    if (toolCount.value) parts.push(`${toolCount.value} tool ${toolCount.value === 1 ? 'call' : 'calls'}`)
    return parts.join(', ')
})

const argChips = (s: ToolStep) =>
    Object.entries(s.args).map(([k, v]) => `${humanize(k)}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)

const pct = (n: unknown) => Math.round(Number(n) * 100)

// Generic summary for tool results that are not a document list
const summary = (r: Record<string, unknown>) =>
    Object.entries(r)
        .filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v))
        .map(([k, v]) => `${humanize(k)}: ${typeof v === 'number' ? v.toLocaleString('en-US') : v}`)
        .join('  ·  ')
</script>

<template>
    <div class="rounded-xl border border-gray-200 dark:border-gray-800">
        <button type="button" class="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
            :aria-expanded="open" @click="open = !open">
            <span class="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <span v-if="running"
                    class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent"></span>
                <svg v-else class="h-4 w-4 text-success-500" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M5 10.5l3.2 3.2L15 6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                        stroke-linejoin="round" />
                </svg>
                {{ headline }}
            </span>
            <svg class="h-4 w-4 shrink-0 text-gray-400 transition-transform" :class="open ? 'rotate-180' : ''"
                viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 8l5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
                    stroke-linejoin="round" />
            </svg>
        </button>

        <ol v-show="open" class="space-y-4 border-t border-gray-200 px-4 py-4 dark:border-gray-800">
            <li v-for="s in steps" :key="s.id" class="flex gap-3">
                <!-- Status icon -->
                <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                    <span v-if="s.status === 'running'"
                        class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent"></span>
                    <svg v-else-if="s.status === 'completed'" class="h-4 w-4 text-success-500" viewBox="0 0 20 20"
                        fill="none" aria-hidden="true">
                        <path d="M5 10.5l3.2 3.2L15 6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round" />
                    </svg>
                    <svg v-else class="h-4 w-4 text-error-500" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                </span>

                <div class="min-w-0 flex-1">
                    <!-- Thinking -->
                    <p v-if="s.kind === 'thinking'" class="text-sm text-gray-500 dark:text-gray-400">{{ s.text }}</p>

                    <!-- Tool call -->
                    <template v-else>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-sm font-medium text-gray-800 dark:text-white/90">{{ humanize(s.name)
                            }}</span>
                            <code
                                class="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500 dark:bg-white/5 dark:text-gray-400">{{ s.id }}</code>
                            <span v-if="s.durationMs != null" class="text-xs text-gray-500 dark:text-gray-400">{{
                                fmtMs(s.durationMs) }}</span>
                        </div>

                        <div v-if="argChips(s).length" class="mt-1.5 flex flex-wrap gap-1.5">
                            <span v-for="chip in argChips(s)" :key="chip"
                                class="max-w-full truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-white/5 dark:text-gray-400">
                                {{ chip }}
                            </span>
                        </div>

                        <p v-if="s.error" class="mt-2 text-xs text-error-600 dark:text-error-500">{{ s.error }}</p>

                        <template v-else-if="s.result">
                            <ul v-if="Array.isArray(s.result.documents)" class="mt-2 space-y-1.5">
                                <li v-for="doc in (s.result.documents as any[])" :key="doc.document_id"
                                    class="flex items-center gap-3 text-xs">
                                    <span class="min-w-0 flex-1 truncate text-gray-700 dark:text-gray-300">{{ doc.title
                                    }}</span>
                                    <span
                                        class="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                        <span class="block h-full rounded-full bg-brand-500"
                                            :style="{ width: pct(doc.relevance) + '%' }"></span>
                                    </span>
                                    <span
                                        class="w-9 shrink-0 text-right tabular-nums text-gray-500 dark:text-gray-400">{{
                                            pct(doc.relevance) }}%</span>
                                </li>
                            </ul>
                            <p v-else class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{{ summary(s.result) }}
                            </p>
                        </template>
                    </template>
                </div>
            </li>
        </ol>
    </div>
</template>