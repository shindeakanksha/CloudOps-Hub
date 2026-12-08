import { useEffect, useState } from 'react'
import ProjectForm from '../components/ProjectForm'
import useAuth from '../hooks/useAuth'
import { deleteProject, getProjects } from '../services/projectService'
import { collectErrors } from '../utils/errors'
import { PROJECT_STATUS_LABELS } from '../utils/labels'
import { canCreateProject, canManageProject } from '../utils/permissions'

const PAGE_SIZE = 10

export default function Projects() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Loads the list again whenever the page number or reloadKey changes.
  useEffect(() => {
    let ignore = false
    getProjects(page)
      .then((result) => {
        if (!ignore) {
          setData(result)
          setError('')
        }
      })
      .catch(() => {
        if (!ignore) setError('Could not load the projects.')
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [page, reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  const handleCreated = () => {
    setPage(1)
    reload()
  }

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Delete project "${project.name}"? Its tasks will be deleted too.`,
    )
    if (!confirmed) return

    try {
      await deleteProject(project.id)
      // If we deleted the last project on this page, go back one page.
      if (data.results.length === 1 && page > 1) setPage(page - 1)
      reload()
    } catch (err) {
      setError(collectErrors(err).join(' '))
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Projects</h1>

      {canCreateProject(user) && (
        <div className="mt-6">
          <ProjectForm onCreated={handleCreated} />
        </div>
      )}

      {isLoading && <p className="mt-6 text-slate-500">Loading...</p>}

      {error && (
        <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {data && data.results.length === 0 && (
        <p className="mt-6 text-slate-500">You have no projects yet.</p>
      )}

      {data && data.results.length > 0 && (
        <>
          <ul className="mt-6 space-y-3">
            {data.results.map((project) => (
              <li
                key={project.id}
                className="flex items-start justify-between gap-4 rounded-xl bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-slate-800">
                      {project.name}
                    </h2>
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {PROJECT_STATUS_LABELS[project.status] ?? project.status}
                    </span>
                  </div>
                  {project.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {project.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">
                    Owner: {project.owner} · {project.members.length} member(s) ·
                    Created {new Date(project.created_at).toLocaleDateString()}
                  </p>
                </div>

                {canManageProject(user, project) && (
                  <button
                    onClick={() => handleDelete(project)}
                    className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <button
              onClick={() => setPage(page - 1)}
              disabled={!data.previous}
              className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!data.next}
              className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}