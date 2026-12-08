import api from './api'

// filters: { project, status, priority }. Empty values are skipped.
export async function getTasks(page = 1, filters = {}) {
  const params = { page }
  for (const [key, value] of Object.entries(filters)) {
    if (value) params[key] = value
  }
  const { data } = await api.get('/tasks/', { params })
  return data
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks/', payload)
  return data
}

export async function updateTask(id, payload) {
  const { data } = await api.patch(`/tasks/${id}/`, payload)
  return data
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}/`)
}