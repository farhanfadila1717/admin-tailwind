<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/utils/cn'
import { ArrowRightIcon } from '@/icons/layout'
import { useRouter } from 'vue-router'
import type { ConversationSummary } from '@/types/conversation'

export interface ConversationRow {
    item: ConversationSummary
}

const props = defineProps<ConversationRow>()
const router = useRouter()

function goToDetail(event: MouseEvent) {
    // Let the inner link/button handle its own click, so we don't navigate twice
    if ((event.target as HTMLElement).closest('a, button')) return
    // router.push(`/execution/${props.item.execution_id}`)
}
</script>

<template>
    <TableRow :class="cn('cursor-pointer')" @click="goToDetail">
        <TableCell class="px-6 py-4 text-start">
            <div class="flex items-center gap-3">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-400">
                    {{ item.ID }}
                </span>
            </div>
        </TableCell>

        <TableCell class="px-6 py-4 text-start">
            <span class="block text-sm text-gray-700 dark:text-gray-400">
                {{ item.UserID }}
            </span>
        </TableCell>

        <TableCell class="px-6 py-4 text-start">
            <span class="text-sm text-gray-700 dark:text-gray-400">
                {{ item.AgentID }}
            </span>
        </TableCell>

        <TableCell class="px-6 py-4 text-start">
            <span class="text-sm text-gray-700 dark:text-gray-400">
                {{ item.Title }}
            </span>
        </TableCell>
        <TableCell class="px-6 py-4 text-start">
            <span class="text-sm text-gray-700 dark:text-gray-400">
                {{ item.Status }}
            </span>
        </TableCell>
        <TableCell class="px-6 py-4 text-start">
            <RouterLink :to="`/conversation/${item.ID}`" class="mt-auto">
                <Button class="self-start">
                    Detail
                    <ArrowRightIcon />
                </Button>
            </RouterLink>
        </TableCell>
    </TableRow>
</template>