import { reactive, readonly } from 'vue'

export interface FailedDialogOptions {
    title?: string
    message: string
    okText?: string
    cancelText?: string
    withCancel?: boolean
}

// Module-level state = one shared dialog for the whole app
const state = reactive({
    open: false,
    title: 'Something went wrong',
    message: '',
    okText: 'Try Again',
    cancelText: 'Cancel',
    withCancel: false,
})

let resolver: ((ok: boolean) => void) | null = null

function settle(ok: boolean) {
    resolver?.(ok)
    resolver = null
}

export function useFailedDialog() {
    /** Resolves true when the OK button is clicked, false on cancel / backdrop / Esc. */
    const showFailed = (opts: FailedDialogOptions): Promise<boolean> => {
        settle(false) // close any pending dialog first
        Object.assign(state, {
            title: 'Something went wrong',
            okText: 'Try Again',
            cancelText: 'Cancel',
            withCancel: false,
            ...opts,
            open: true,
        })
        return new Promise<boolean>((resolve) => (resolver = resolve))
    }

    return { state: readonly(state), showFailed }
}

// used by the host component
export const _failedDialogInternals = { state, settle }