<template>
  <ConfigProvider :dir="dir">
    <ThemeProvider>
      <SidebarProvider>
        <RouterView />
        <ConfirmDialogHost />
      </SidebarProvider>
    </ThemeProvider>
  </ConfigProvider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ConfigProvider } from 'reka-ui'
import ThemeProvider from './components/layout/ThemeProvider.vue'
import SidebarProvider from './components/layout/SidebarProvider.vue'
import { useRTL } from './composables/useRTL'
import ConfirmDialogHost from './components/ui/dialog/ConfirmDialogHost.vue'

// reka-ui popper wrappers (dropdowns, popovers, tooltips, selects) read their direction from here;
// without it they stay `ltr` and floating-ui aligns them as if the page was left-to-right.
const { isRtl } = useRTL()
const dir = computed(() => (isRtl.value ? 'rtl' : 'ltr'))
</script>
