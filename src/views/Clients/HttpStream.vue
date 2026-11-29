<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue';
import Button from '@/components/ui/button/Button.vue';
import Card from '@/components/ui/card/Card.vue';
import Field from '@/components/ui/field/Field.vue';
import FieldLabel from '@/components/ui/field/FieldLabel.vue';
import Input from '@/components/ui/input/Input.vue';
import { HttpStream } from '@/services/client.service';
import { cn } from '@/utils';
import { computed, ref } from 'vue';

const endpoint = ref(
  'https://nexus.mindlabs.id/mccarthy/ai-agent/executions/events/subscribe'
);

const loading = ref(false);
const error = ref<string | null>(null);
const output = ref<any[]>([]);
const outputDesc = computed(() => [...output.value].reverse());

const stream = new HttpStream({
  onData: (data) => {
    output.value.push(data);
  },
  onError: (err) => {
    error.value = err instanceof Error ? err.message : String(err);
  },
  onStop: () => {
    loading.value = false;
    console.log('Stream stopped');
  },
});

const onButtonClick = () => {
  if (loading.value) {
    stream.stop();
  } else {
    output.value = [];
    error.value = null;
    loading.value = true;

    stream.start({
      url: endpoint.value,
      method: 'POST',
      data: {
        "execution_id": "exec_019a82f1",
        "last_event_id": ""
      },
    });
  }
};
</script>

<template>
  <AdminLayout>
    <h1 class="text-2xl font-bold dark:text-white">Http Streaming</h1>

    <Card :class="cn('mt-4')">
      <Field>
        <FieldLabel>End Point</FieldLabel>

        <div class="flex items-center space-x-4">
          <Input v-model="endpoint" type="text" placeholder="Enter endpoint URL" />

          <Button :variant="loading ? 'destructive' : 'default'" @click="onButtonClick">
            {{ loading ? 'Stop' : 'Start' }}
          </Button>
        </div>
      </Field>

      <!-- Error -->
      <div v-if="error" class="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10">
        {{ error }}
      </div>

      <!-- Stream Output -->
      <div class="mt-6 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold dark:text-white">
            Stream Events
          </h3>

          <span class="text-sm text-gray-500">
            {{ output.length }} events
          </span>
        </div>

        <div v-if="output.length === 0"
          class="rounded-lg border border-gray-200 p-8 text-center text-gray-500 dark:border-gray-800">
          No stream data yet.
        </div>

        <!-- Loop JSON data -->
        <div v-for="(item, index) in outputDesc" :key="index"
          class="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-sm font-medium dark:text-white">
              sequence #{{ item.sequence }}
            </span>

            <span class="text-xs text-gray-400">
              {{ new Date().toLocaleTimeString() }}
            </span>
          </div>

          <pre
            class="overflow-x-auto rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-800 dark:text-white/50"><code>{{ JSON.stringify(item, null, 2) }}</code></pre>
        </div>
      </div>
    </Card>
  </AdminLayout>
</template>