import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface UserInfo {
  id: number
  username: string
  email: string
  avatar?: string
}

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string | null>(null)
  const userInfo = ref<UserInfo | null>(null)

  // Actions
  function setToken(newToken: string | null) {
    token.value = newToken
  }

  function setUserInfo(newUserInfo: UserInfo | null) {
    userInfo.value = newUserInfo
  }

  function logout() {
    token.value = null
    userInfo.value = null
  }

  // Return all state per Pinia best practices
  return {
    token,
    userInfo,
    setToken,
    setUserInfo,
    logout
  }
})
