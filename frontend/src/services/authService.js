import api, { tokenStorage } from './api'

export async function getMe() {
  const { data } = await api.get('/auth/me/')
  return data
}

// Logs in, saves the tokens, and returns the user.
export async function login(username, password) {
  const { data } = await api.post('/auth/login/', { username, password })
  tokenStorage.set(data)
  return getMe()
}

export async function register(payload) {
  const { data } = await api.post('/auth/register/', payload)
  return data
}

export function logout() {
  tokenStorage.clear()
}