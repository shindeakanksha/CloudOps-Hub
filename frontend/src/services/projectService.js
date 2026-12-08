import api from './api'

// Returns { count, next, previous, results } for one page of projects.
export async function getProjects(page = 1) {
  const { data } = await api.get('/projects/', { params: { page } })
  return data
}

export async function createProject(payload) {
  const { data } = await api.post('/projects/', payload)
  return data
}

export async function deleteProject(id) {
  await api.delete(`/projects/${id}/`)
}