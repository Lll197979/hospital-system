import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, logout as apiLogout, getMe } from '../api/auth.js'

const roleLabels = {
  patient: '患者',
  doctor: '医生',
  nurse: '护士',
  pharmacist: '药师',
  insurance: '医保人员',
  admin: '系统管理员',
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('hms_token') || '')
  const role = ref(localStorage.getItem('hms_role') || '')
  const userName = ref(localStorage.getItem('hms_user') || '')
  const menus = ref(JSON.parse(localStorage.getItem('hms_menus') || '[]'))
  const loggedIn = ref(!!token.value)
  const loading = ref(false)

  const roleLabel = computed(() => roleLabels[role.value] || '')

  async function initAuth() {
    if (!token.value) {
      loggedIn.value = false
      return
    }
    try {
      const res = await getMe()
      const d = res.data
      role.value = d.role
      userName.value = d.userName
      menus.value = d.menus || []
      loggedIn.value = true
      localStorage.setItem('hms_role', d.role)
      localStorage.setItem('hms_user', d.userName)
      localStorage.setItem('hms_menus', JSON.stringify(d.menus || []))
    } catch {
      clearAuth()
    }
  }

  async function loginAction(username, password) {
    const res = await apiLogin(username, password)
    const d = res.data
    token.value = d.token
    role.value = d.role
    userName.value = d.userName
    menus.value = d.menus || []
    loggedIn.value = true
    localStorage.setItem('hms_token', d.token)
    localStorage.setItem('hms_role', d.role)
    localStorage.setItem('hms_user', d.userName)
    localStorage.setItem('hms_menus', JSON.stringify(d.menus || []))
    return d
  }

  async function logoutAction() {
    try { await apiLogout() } catch { /* ignore */ }
    clearAuth()
  }

  function clearAuth() {
    token.value = ''
    role.value = ''
    userName.value = ''
    menus.value = []
    loggedIn.value = false
    localStorage.removeItem('hms_token')
    localStorage.removeItem('hms_role')
    localStorage.removeItem('hms_user')
    localStorage.removeItem('hms_menus')
  }

  function canAccess(path) {
    if (!role.value) return false
    return menus.value.some(m => path.startsWith(m.path))
  }

  return { token, role, userName, menus, loggedIn, loading, roleLabel, initAuth, loginAction, logoutAction, canAccess }
})
