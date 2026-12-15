<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { createConversation } from '@/services/conversation.service'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const form = reactive({
    UserId: '',
    AgentId: '',
    Channel: '',
    ExternalConversationId: '',
    Title: '',
    Status: 'ACTIVE',
    Metadata: '{}',
})

type Field = keyof typeof form

const errors = reactive<Partial<Record<Field, string>>>({})
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const textFields: { key: Field; label: string; placeholder: string; required?: boolean }[] = [
    { key: 'Title', label: 'Title', placeholder: 'Conv Test 1', required: true },
    { key: 'UserId', label: 'User ID', placeholder: 'UUID', required: true },
    { key: 'AgentId', label: 'Agent ID', placeholder: 'UUID', required: true },
    { key: 'Channel', label: 'Channel', placeholder: 'Optional' },
    { key: 'ExternalConversationId', label: 'External conversation ID', placeholder: 'Optional' },
]

// Adjust to the statuses your backend accepts
const statuses = ['ACTIVE', 'ARCHIVED']

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function validate() {
    for (const key of Object.keys(errors) as Field[]) delete errors[key]

    if (!form.Title.trim()) errors.Title = 'Enter a title.'
    if (!uuidPattern.test(form.UserId.trim())) errors.UserId = 'Enter a valid UUID.'
    if (!uuidPattern.test(form.AgentId.trim())) errors.AgentId = 'Enter a valid UUID.'

    try {
        const parsed = JSON.parse(form.Metadata || '{}')
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            errors.Metadata = 'Metadata must be a JSON object, such as {}.'
        }
    } catch {
        errors.Metadata = 'Metadata is not valid JSON.'
    }

    return Object.keys(errors).length === 0
}

async function submit() {
    errorMessage.value = ''
    successMessage.value = ''
    if (loading.value || !validate()) return

    loading.value = true
    try {
        const response = await createConversation({
            ...form,
            UserId: form.UserId.trim(),
            AgentId: form.AgentId.trim(),
            Title: form.Title.trim(),
            Metadata: form.Metadata.trim() || '{}',
        })

        const id = response.Convesation?.ID
        if (id) {
            // Adjust to your detail route
            await router.push(`/conversations/${id}`)
        } else {
            successMessage.value = 'Conversation created.'
        }
    } catch (ex) {
        errorMessage.value = ex instanceof Error ? ex.message : String(ex)
    } finally {
        loading.value = false
    }
}

const input =
    'w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:bg-gray-900 dark:text-white/90'
const border = (key: Field) => (errors[key] ? 'border-error-500' : 'border-gray-300 dark:border-gray-700')
const label = 'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400'
</script>

<template>
    <AdminLayout>
        <PageBreadcrumb page-title="Create Conversation" />

        <form novalidate
            class="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]"
            @submit.prevent="submit">
            <div v-if="errorMessage" role="alert"
                class="rounded-lg bg-error-50 p-4 text-sm text-error-600 dark:bg-error-500/15">
                Couldn't create the conversation. {{ errorMessage }}
            </div>
            <div v-if="successMessage" role="status"
                class="rounded-lg bg-success-50 p-4 text-sm text-success-600 dark:bg-success-500/15">
                {{ successMessage }}
            </div>

            <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div v-for="field in textFields" :key="field.key">
                    <label :for="field.key" :class="label">
                        {{ field.label }}<span v-if="field.required" class="text-error-500"> *</span>
                    </label>
                    <input :id="field.key" v-model="form[field.key]" type="text" :placeholder="field.placeholder"
                        :aria-invalid="!!errors[field.key]" :class="[input, border(field.key)]" />
                    <p v-if="errors[field.key]" class="mt-1.5 text-xs text-error-500">{{ errors[field.key] }}</p>
                </div>

                <div>
                    <label for="Status" :class="label">Status</label>
                    <select id="Status" v-model="form.Status" :class="[input, border('Status')]">
                        <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
                    </select>
                </div>
            </div>

            <div>
                <label for="Metadata" :class="label">Metadata (JSON)</label>
                <textarea id="Metadata" v-model="form.Metadata" rows="6" spellcheck="false"
                    :aria-invalid="!!errors.Metadata" :class="[input, border('Metadata'), 'font-mono']"></textarea>
                <p v-if="errors.Metadata" class="mt-1.5 text-xs text-error-500">{{ errors.Metadata }}</p>
            </div>

            <div class="flex justify-end gap-3">
                <button type="button"
                    class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                    @click="router.back()">
                    Cancel
                </button>
                <button type="submit" :disabled="loading"
                    class="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50">
                    {{ loading ? 'Creating...' : 'Create conversation' }}
                </button>
            </div>
        </form>
    </AdminLayout>
</template>