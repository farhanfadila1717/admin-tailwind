<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/utils/cn'
import { ArrowRightIcon } from '@/icons/layout'
import { useRouter } from 'vue-router'
import type { PlatformSummary } from '@/types/platform'
import VerifiyIcon from '@/icons/layout/VerifiyIcon.vue'
import PlayIcon from '@/icons/layout/PlayIcon.vue'
import PlatformVerify from './PlatformVerify.vue'
import { ref } from 'vue'
import StopIcon from '@/icons/layout/StopIcon.vue'

export interface PlatformRow {
  item: PlatformSummary
}

const props = defineProps<PlatformRow>()
const router = useRouter()

function goToDetail(event: MouseEvent) {
  // Let the inner link/button handle its own click, so we don't navigate twice
  if ((event.target as HTMLElement).closest('a, button')) return
  router.push(`/agents/${props.item.PlatformIntegrationId}`)
}

const showVerifyDialog = ref(false)
const isRunning = ref(false)

</script>

<template>
  <PlatformVerify v-model:open="showVerifyDialog" :-platform-integration-id="props.item.PlatformIntegrationId" />
  <TableRow :class="cn('cursor-pointer')" @click="goToDetail">
    <TableCell class="px-6 py-4 text-start">
      <div class="flex items-center gap-3">

        <span class="text-sm font-medium text-gray-700 dark:text-gray-400">
          {{ item.PlatformIntegrationId }}
        </span>
      </div>
    </TableCell>

    <TableCell class="px-6 py-4 text-start">
      <span class="block text-sm text-gray-700 dark:text-gray-400">
        {{ item.PlatformIntegrationUserDefinedName }}
      </span>
    </TableCell>

    <TableCell class="px-6 py-4 text-start">
      <span class="text-sm text-gray-700 dark:text-gray-400">
        {{ item.PlatformIntegrationExternalId }}
      </span>
    </TableCell>

    <TableCell class="px-6 py-4 text-start">
      <span class="text-sm text-gray-700 dark:text-gray-400">
        {{ item.PlatformIntegrationStatus }}
      </span>
    </TableCell>

    <TableCell class="px-6 py-4 text-start flex space-x-2">
      <Button :variant="isRunning ? 'destructive' : 'default'" class="self-start" @click="isRunning = !isRunning">
        {{ isRunning ? 'Stop' : 'Start' }}
        <component :is="isRunning ? StopIcon : PlayIcon" />
      </Button>
      <Button variant="outline" class="self-start" @click="showVerifyDialog = true">
        Verify
        <VerifiyIcon />
      </Button>
    </TableCell>

  </TableRow>
</template>