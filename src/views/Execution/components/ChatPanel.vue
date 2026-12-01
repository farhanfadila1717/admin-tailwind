<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import Button from '@/components/ui/button/Button.vue';
import Input from '@/components/ui/input/Input.vue';
import SendIcon from '@/icons/layout/SendIcon.vue';

interface Message {
  id: string
  role: 'user' | 'agent'
  text: string
  time?: string // ISO string
}

const props = withDefaults(
  defineProps<{ messages?: Message[]; userLabel?: string; agentLabel?: string }>(),
  {
    userLabel: 'user_12345',
    agentLabel: 'Customer Support Agent',
    messages: () => [
      {
        id: '1',
        role: 'user',
        text: 'Hi, I would like to reschedule my appointment for tomorrow.',
        time: '2026-11-20T19:30:00Z',
      },
      {
        id: '2',
        role: 'agent',
        text: 'Of course! I can help you reschedule your appointment. What date and time would work best for you?',
        time: '2026-11-20T19:30:03Z',
      },
    ],
  },
)

const emit = defineEmits<{ (e: 'send', text: string): void }>()

const list = ref<Message[]>([...props.messages])
const draft = ref('')
const scroller = ref<HTMLElement | null>(null)

const fmtTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
    : ''

const scrollToBottom = async () => {
  await nextTick()
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
}

const send = () => {
  const text = draft.value.trim()
  if (!text) return
  list.value.push({ id: crypto.randomUUID(), role: 'user', text, time: new Date().toISOString() })
  emit('send', text)
  draft.value = ''
}

watch(() => list.value.length, scrollToBottom)
onMounted(scrollToBottom)
</script>

<template>
  <!-- Flex column: messages take the remaining height, input stays pinned at the bottom -->
  <section
    class="flex h-[500px] flex-col rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <!-- Messages -->
    <div ref="scroller" class="flex-1 space-y-5 overflow-y-auto p-5">
      <p v-if="!list.length" class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
        No messages yet. Type a message below to start.
      </p>

      <div v-for="m in list" :key="m.id" class="flex items-start gap-3"
        :class="m.role === 'agent' ? 'flex-row-reverse' : ''">
        <!-- Avatar -->
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold" :class="m.role === 'agent'
          ? 'bg-brand-500 text-white'
          : 'bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300'
          ">
          {{ m.role === 'agent' ? 'AI' : 'U' }}
        </div>

        <!-- Bubble -->
        <div class="max-w-[80%] sm:max-w-xl" :class="m.role === 'agent' ? 'text-right' : ''">
          <p class="mb-1 text-xs text-gray-500 dark:text-gray-400">
            {{ m.role === 'agent' ? agentLabel : userLabel }}
            <span v-if="m.time"> · {{ fmtTime(m.time) }}</span>
          </p>
          <div class="whitespace-pre-wrap break-words px-4 py-3 text-left text-sm" :class="m.role === 'agent'
            ? 'rounded-2xl rounded-tr-sm bg-brand-500 text-white'
            : 'rounded-2xl rounded-tl-sm bg-gray-100 text-gray-800 dark:bg-white/5 dark:text-white/90'
            ">
            {{ m.text }}
          </div>
        </div>
      </div>
    </div>

    <!-- Input bar -->
    <div class="flex gap-2 border-t border-gray-200 p-4 dark:border-gray-800">
      <Input v-model="draft" type="text" class="grow" placeholder="Type message here" @keydown.enter.prevent="send" />
      <Button aria-label="Send message" @click="send">
        <SendIcon />
      </Button>
    </div>
  </section>
</template>