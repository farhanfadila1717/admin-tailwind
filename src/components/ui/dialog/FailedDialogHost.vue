<script setup lang="ts">
import FailedDialog from './FailedDialog.vue'
import { _failedDialogInternals as ctx } from '@/composables/useFailedDialog.ts'

const { state, settle } = ctx
</script>

<template>
    <FailedDialog v-model="state.open" :title="state.title" :message="state.message" :ok-text="state.okText"
        :cancel-text="state.cancelText" :with-cancel="state.withCancel" @ok="settle(true)" @cancel="settle(false)" />
</template>