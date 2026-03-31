import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  // State
  const collapsed = ref<boolean>(false)

  // Actions
  function toggleSidebar() {
    collapsed.value = !collapsed.value
  }

  // Return all state per Pinia best practices
  return {
    collapsed,
    toggleSidebar
  }
})
