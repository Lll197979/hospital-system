import api from './index.js'

export function register(username, password, role) {
  return api.post('/api/auth/register', { username, password, role })
}

export function login(username, password) {
  return api.post('/api/auth/login', { username, password })
}

export function logout() {
  return api.post('/api/auth/logout')
}

export function getMe() {
  return api.get('/api/auth/me')
}
