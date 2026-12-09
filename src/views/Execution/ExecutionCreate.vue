<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

import AdminLayout from "@/components/layout/AdminLayout.vue";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field/Field.vue";
import FieldLabel from "@/components/ui/field/FieldLabel.vue";
import { Input } from '@/components/ui/input';
import { Textarea } from "@/components/ui/textarea";
import { createExecution } from "@/services/execution.service";
import { useConfirmDialog } from '@/composables/useConfirmDialog'

const { showFailed } = useConfirmDialog()

const router = useRouter();

const loading = ref(false);
const errorMessage = ref("");
// Form
const conversationId = ref("");
const externalChatId = ref("");
const inputPreview = ref("");

async function handleSubmit() {
  errorMessage.value = "";

  loading.value = true;

  try {
    if (!conversationId.value.trim()) {
      throw 'Conversation Id required'
    }

    if (!externalChatId.value.trim()) {
      throw 'External Chat Id required'
    }

    if (!inputPreview.value.trim()) {
      throw 'Input Preview required'
    }

    const response = await createExecution({
      ConversationID: conversationId.value.trim(),
      Input: {
        Text: inputPreview.value.trim(),

      },
      Channel: {
        ExternalChatID: externalChatId.value.trim(),
      },
      Context: {},
      Options: {},
    })

    if (!response.IsSuccess) {
      const retry = await showFailed({
        title: 'Error',
        message: 'Failed to Create new exection',
        withCancel: true,
      })
      return;
    }

    const retry = await showFailed({
      title: 'Success',
      message: 'Succcess added new Execution',
      withCancel: true,
    })
  } catch (error) {
    console.error("Failed to create execution:", error);
    errorMessage.value = "Failed to create execution. Please try again.";

  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  router.push("/executions");
}
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-5xl">
      <!-- Page Header -->
      <div class="mb-6">
        <button type="button" class="mb-3 text-sm text-gray-500 hover:text-gray-800" @click="handleCancel">
          ← Back to Executions
        </button>

        <h1 class="text-2xl font-bold text-gray-800 dark:text-white">
          Create Execution
        </h1>

        <p class="mt-1 text-sm text-gray-500">
          Configure a new AI execution for your platform.
        </p>
      </div>

      <!-- Form Card -->
      <form @submit.prevent="handleSubmit">
        <div class="rounded-xl border border-gray-200 bg-white dark:bg-gray-800 p-6 dark:border-gray-800">
          <div class="space-y-4">
            <div>
              <Field>
                <FieldLabel>
                  Conversation ID
                </FieldLabel>

                <Input v-model="conversationId" type="text" placeholder="Conversation id type here" />
              </Field>
            </div>

            <div>
              <Field>
                <FieldLabel>
                  External Chat ID (Agent ID)
                </FieldLabel>

                <Input v-model="externalChatId" type="text" placeholder="Type external chat id here" />
              </Field>
            </div>

            <!-- Description -->
            <div>
              <Field>
                <FieldLabel>
                  Input Preview
                </FieldLabel>

                <Textarea v-model="inputPreview" placeholder="Type input preview here" />
              </Field>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage"
            class="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {{ errorMessage }}
          </div>

          <!-- Actions -->
          <div class="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">

            <Button type="submit" :disabled="loading">
              {{ loading ? "Creating..." : "Submit" }}
            </Button>
          </div>
        </div>
      </form>
    </div>
  </AdminLayout>
</template>