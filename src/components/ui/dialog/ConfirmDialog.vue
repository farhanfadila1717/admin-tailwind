<script setup lang="ts">
import { computed } from 'vue'
import Dialog from './Dialog.vue'
import DialogContent from './DialogContent.vue'
import DialogHeader from './DialogHeader.vue'
import DialogTitle from './DialogTitle.vue'
import DialogDescription from './DialogDescription.vue'
import DialogFooter from './DialogFooter.vue'
import Button from '../button/Button.vue'

const props = withDefaults(defineProps<{
    modelValue: boolean
    title: string
    message: string
    okText?: string
    cancelText?: string
    withCancel?: boolean
}>(), {
    okText: 'Try Again',
    cancelText: 'Cancel',
    withCancel: false,
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'ok'): void
    (e: 'cancel'): void
}>()

let confirmed = false

// Dialog's open state <-> modelValue.
// Closing via Esc, overlay click or the X button counts as cancel.
const open = computed({
    get: () => props.modelValue,
    set: (value: boolean) => {
        if (!value && !confirmed) emit('cancel')
        confirmed = false
        emit('update:modelValue', value)
    },
})

const onOk = () => {
    confirmed = true
    emit('ok')
    open.value = false
}
</script>

<template>
    <Dialog v-model:open="open">
        <DialogContent class="sm:max-w-[480px]">
            <DialogHeader>
                <DialogTitle>{{ title }}</DialogTitle>
                <DialogDescription>{{ message }}</DialogDescription>
            </DialogHeader>

            <DialogFooter class="sm:justify-center">
                <Button v-if="withCancel" type="button" variant="outline" @click="open = false">
                    {{ cancelText }}
                </Button>
                <Button variant="default" @click="onOk">
                    {{ okText }}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
</template>