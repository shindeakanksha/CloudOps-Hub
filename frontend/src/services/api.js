import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

// Small helper to save and read the login tokens in the browser.
export const tokenStorage = {
  getAccess: () => localStorage.getItem('access_token'),
  getRefresh: () => localStorage.getItem('refresh_token'),
  set: ({ access, refresh }) => {
    if (access) localStorage.setItem('access_token', access)
    if (refresh) localStorage.setItem('refresh_token', refresh)
  },
  clear: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  },
}

const api = axios.create({ baseURL: API_URL })

// Before every request: add the access token to the headers.
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// These calls must never trigger a token refresh.
const AUTH_URLS = ['/auth/login/', '/auth/register/', '/auth/refresh/']

// After every response: if the access token expired (401),
// get a new one with the refresh token and repeat the request once.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const refresh = tokenStorage.getRefresh()
    const canRetry =
      error.response?.status === 401 &&
      !original._retry &&
      refresh &&
      !AUTH_URLS.includes(original.url)

    if (canRetry) {
      original._retry = true
      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh/`, { refresh })
        tokenStorage.set({ access: data.access })
        original.headers.Authorization = `Bearer ${data.access}`
        return api(original)
      } catch {
        tokenStorage.clear()
      }
    }
    return Promise.reject(error)
  },
)

export default api