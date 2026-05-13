import axios from 'axios'

// 开发模式：通过 Vite 代理到本地 8080
// 生产模式：直接访问 Render 部署的后端地址
const BASE_URL = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor: attach token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('hms_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: handle 401 globally
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('hms_token')
      localStorage.removeItem('hms_role')
      localStorage.removeItem('hms_user')
      localStorage.removeItem('hms_menus')
      if (window.location.hash !== '#/login') {
        window.location.hash = '#/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
