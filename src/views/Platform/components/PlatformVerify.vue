<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { verifyPlatform } from '@/services/platform.service';
import QrcodeVue from 'qrcode.vue'
import { Button } from '@/components/ui/button';
import { LoaderCircleIcon } from '@/icons/layout';
import RefreshIcon from '@/icons/layout/RefreshIcon.vue';
const props = defineProps<{ PlatformIntegrationId: number }>()
const open = defineModel<boolean>('open', { default: false })

const errorMessage = ref('')
const qrCodeData = ref('')
const loading = ref(false)

let requestId = 0

async function fetchPlatformVerify() {
  const current = ++requestId
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await verifyPlatform(props.PlatformIntegrationId)
    if (current !== requestId) return // dialog closed or reopened meanwhile
    qrCodeData.value = response.RawConnectionCode
  } catch (ex) {
    if (current !== requestId) return
    errorMessage.value = ex instanceof Error ? ex.message : String(ex)
  } finally {
    if (current === requestId) loading.value = false
  }
}

watch(open, (isOpen) => {
  if (isOpen) {
    fetchPlatformVerify()
  } else {
    requestId++ // ignore any in-flight response
    qrCodeData.value = '' // don't show a stale or expired QR next time
    errorMessage.value = ''
  }
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="flex max-h-[85vh] flex-col sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Verify Platform</DialogTitle>
      </DialogHeader>

      <!-- Put your form fields here -->
      <div class="mt-4 flex items-center justify-center">
        <div class="flex size-[200px] items-center justify-center">
          <!-- Loading -->
          <div v-if="loading" class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-400">
            <LoaderCircleIcon class="size-8 animate-spin" />
            <span class="text-sm">Generating QR code…</span>
          </div>

          <!-- Error -->
          <p v-else-if="errorMessage" class="text-center text-sm text-red-500">
            {{ errorMessage }}
          </p>

          <!-- QR -->
          <QrcodeVue v-else-if="qrCodeData" :value="qrCodeData" :size="200" level="M" render-as="svg" />
        </div>
      </div>

      <DialogFooter>
        <Button v-if="qrCodeData" variant="outline" @click="fetchPlatformVerify">
          Refresh
          <RefreshIcon />
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>