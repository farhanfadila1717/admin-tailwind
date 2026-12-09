<script setup lang="ts">
import ConfirmDialog from './ConfirmDialog.vue';
import { _failedDialogInternals as ctx } from '@/composables/useConfirmDialog.ts'

const { state, settle } = ctx
</script>

<template>
    <ConfirmDialog v-model="state.open" :title="state.title" :message="state.message" :ok-text="state.okText"
        :cancel-text="state.cancelText" :with-cancel="state.withCancel" @ok="settle(true)" @cancel="settle(false)" />
</template>