<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { getDetailConversation } from '@/services/conversation.service'
import type { ConversationSummary } from '@/types/conversation'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const data = ref<ConversationSummary>()

async function fetchConversationDetail() {
    const id = route.params.id as string | undefined
    if (!id) return

    loading.value = true
    errorMessage.value = ''

    try {
        const response = await getDetailConversation(id)
        // Ignore a slow response for a conversation we already left
        if (id !== route.params.id) return
        data.value = response.Convesation
    } catch (ex) {
        if (id !== route.params.id) return
        errorMessage.value = ex instanceof Error ? ex.message : String(ex)
    } finally {
        if (id === route.params.id) loading.value = false
    }
}

watch(
    () => route.params.id,
    () => {
        data.value = undefined
        fetchConversationDetail()
    },
    { immediate: true },
)

function formatDate(value?: string) {
    if (!value) return '-'
    const date = new Date(value)
    // Also hides Go zero time (0001-01-01)
    if (Number.isNaN(date.getTime()) || date.getFullYear() <= 1) return '-'
    return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

const statusClass = computed(() => {
    switch (data.value?.Status?.toLowerCase()) {
        case 'active':
        case 'open':
            return 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
        case 'pending':
            return 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400'
        case 'deleted':
        case 'archived':
            return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
        default:
            return 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80'
    }
})

const metadata = computed(() => {
    const raw = data.value?.Metadata
    if (!raw) return ''
    try {
        return JSON.stringify(JSON.parse(raw), null, 2)
    } catch {
        return raw
    }
})

const identifiers = computed(() => [
    { label: 'Conversation ID', value: data.value?.ID },
    { label: 'User ID', value: data.value?.UserID },
    { label: 'Agent ID', value: data.value?.AgentID },
    { label: 'External conversation ID', value: data.value?.ExternalConversationID },
])

const timeline = computed(() => [
    { label: 'Created', value: data.value?.CreatedAt },
    { label: 'Updated', value: data.value?.UpdatedAt },
    { label: 'Last message', value: data.value?.LastMessageAt },
    { label: 'Archived', value: data.value?.ArchivedAt },
    { label: 'Deleted', value: data.value?.DeletedAt },
])

const copied = ref('')

async function copy(value: string) {
    try {
        await navigator.clipboard.writeText(value)
        copied.value = value
        setTimeout(() => (copied.value = ''), 1500)
    } catch {
        copied.value = ''
    }
}

const card = 'rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]'
const button =
    'rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]'
</script>

<template>
    <AdminLayout>
        <PageBreadcrumb page-title="Conversation Detail" />

        <div class="space-y-5">
            <div class="flex justify-between gap-3">
                <button type="button" :class="button" @click="router.back()">Back</button>
                <button type="button" :class="button" :disabled="loading" @click="fetchConversationDetail">
                    {{ loading ? 'Loading...' : 'Refresh' }}
                </button>
            </div>

            <div v-if="errorMessage" role="alert"
                class="rounded-xl border border-error-500 bg-error-50 p-4 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/15 dark:text-error-500">
                Couldn't load the conversation. {{ errorMessage }}
            </div>

            <div v-if="loading && !data" :class="card" class="animate-pulse space-y-4">
                <div class="h-6 w-1/3 rounded bg-gray-100 dark:bg-gray-800"></div>
                <div class="h-4 w-2/3 rounded bg-gray-100 dark:bg-gray-800"></div>
                <div class="h-4 w-1/2 rounded bg-gray-100 dark:bg-gray-800"></div>
            </div>

            <template v-else-if="data">
                <section :class="card">
                    <div class="flex flex-wrap items-center gap-3">
                        <h2 class="break-words text-xl font-semibold text-gray-800 dark:text-white/90">
                            {{ data.Title || 'Untitled conversation' }}
                        </h2>
                        <span class="rounded-full px-2.5 py-0.5 text-xs font-medium capitalize" :class="statusClass">
                            {{ data.Status || 'unknown' }}
                        </span>
                    </div>
                    <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Channel: {{ data.Channel || '-' }}. Next message sequence: {{ data.NextMessageSeq }}.
                    </p>
                </section>

                <div class="grid grid-cols-1 gap-5 xl:grid-cols-3">
                    <section :class="card" class="xl:col-span-2">
                        <h3 class="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Identifiers</h3>
                        <dl class="divide-y divide-gray-100 dark:divide-gray-800">
                            <div v-for="item in identifiers" :key="item.label" class="py-3">
                                <dt class="text-xs text-gray-500 dark:text-gray-400">{{ item.label }}</dt>
                                <dd class="mt-1 flex items-start justify-between gap-3">
                                    <span class="break-all text-sm font-medium text-gray-800 dark:text-white/90">
                                        {{ item.value || '-' }}
                                    </span>
                                    <button v-if="item.value" type="button"
                                        class="shrink-0 text-xs font-medium text-brand-500 hover:text-brand-600"
                                        @click="copy(item.value)">
                                        {{ copied === item.value ? 'Copied' : 'Copy' }}
                                    </button>
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section :class="card">
                        <h3 class="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Activity</h3>
                        <dl class="space-y-4">
                            <div v-for="item in timeline" :key="item.label">
                                <dt class="text-xs text-gray-500 dark:text-gray-400">{{ item.label }}</dt>
                                <dd class="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">
                                    {{ formatDate(item.value) }}
                                </dd>
                            </div>
                        </dl>
                    </section>
                </div>

                <section :class="card">
                    <h3 class="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Metadata</h3>
                    <pre v-if="metadata"
                        class="max-h-96 overflow-auto rounded-lg bg-gray-50 p-4 text-xs text-gray-700 dark:bg-gray-900 dark:text-gray-300">{{ metadata }}</pre>
                    <p v-else class="text-sm text-gray-500 dark:text-gray-400">No metadata.</p>
                </section>
            </template>

            <div v-else-if="!errorMessage" :class="card" class="text-sm text-gray-500 dark:text-gray-400">
                Conversation not found.
            </div>
        </div>
    </AdminLayout>
</template>