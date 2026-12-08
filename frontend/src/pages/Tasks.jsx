import { useEffect, useState } from 'react'
import TaskForm from '../components/TaskForm'
import useAuth from '../hooks/useAuth'
import { getProjects } from '../services/projectService'
import { deleteTask, getTasks, updateTask } from '../services/taskService'
import { collectErrors } from '../utils/errors'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels'
import {
  canChangeStatus,
  canCreateTask,
  canManageTask,
} from '../utils/permissions'

const PAGE_SIZE = 10
const EMPTY_FILTERS = { project: '', status: '', priority: '' }

export default function Tasks() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [projects, setProjects] = useState([])
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Load the projects once (for the filter, the form and the permission checks).
  // This first page holds up to 10 projects. We improve this later if needed.
  useEffect(() => {
    getProjects(1)
      .then((result) => setProjects(result.results))
      .catch(() => setError('Could not load the projects.'))
  }, [])

  // Load the tasks again when the page, the filters or reloadKey change.
  useEffect(() => {
    let ignore = false
    getTasks(page, filters)
      .then((result) => {
        if (!ignore) {
          setData(result)
          setError('')
        }
      })
      .catch(() => {
        if (!ignore) setError('Could not load the tasks.')
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [page, filters, reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  const handleFilterChange = (event) => {
    setFilters({ ...filters, [event.target.name]: event.target.value })
    setPage(1)
  }

  const handleStatusChange = async (task, status) => {
    try {
      await updateTask(task.id, { status })
      reload()
    } catch (err) {
      setError(collectErrors(err).join(' '))
    }
  }

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return
    try {
      await deleteTask(task.id)
      if (data.results.length === 1 && page > 1) setPage(page - 1)
      reload()
    } catch (err) {
      setError(collectErrors(err).join(' '))
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1
  const selectClass = 'rounded-md border border-slate-300 px-3 py-2 text-sm'

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Tasks</h1>

      {canCreateTask(user, projects) && (
        <div className="mt-6">
          <TaskForm
            projects={projects.filter(
              (project) => user.role === 'admin' || project.owner_id === user.id,
            )}
            onCreated={() => {
              setPage(1)
              reload()
            }}
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <select
          name="project"
          value={filters.project}
          onChange={handleFilterChange}
          className={selectClass}
        >
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>

        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className={selectClass}
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          name="priority"
          value={filters.priority}
          onChange={handleFilterChange}
          className={selectClass}
        >
          <option value="">All priorities</option>
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="mt-6 text-slate-500">Loading...</p>}

      {error && (
        <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {data && data.results.length === 0 && (
        <p className="mt-6 text-slate-500">No tasks found.</p>
      )}

      {data && data.results.length > 0 && (
        <>
          <ul className="mt-6 space-y-3">
            {data.results.map((task) => (
              <li
                key={task.id}
                className="flex items-start justify-between gap-4 rounded-xl bg-white p-5 shadow-sm"
              >
                <div>
                  <h2 className="font-semibold text-slate-800">{task.title}</h2>
                  {task.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {task.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">
                    {task.project_name} · Assignee:{' '}
                    {task.assignee_name ?? 'Unassigned'} · Priority:{' '}
                    {PRIORITY_LABELS[task.priority] ?? task.priority} · Due:{' '}
                    {task.due_date ?? 'no date'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {canChangeStatus(user, task, projects) ? (
                    <select
                      value={task.status}
                      onChange={(event) =>
                        handleStatusChange(task, event.target.value)
                      }
                      className={selectClass}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="rounded bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700">
                      {STATUS_LABELS[task.status] ?? task.status}
                    </span>
                  )}

                  {canManageTask(user, task, projects) && (
                    <button
                      onClick={() => handleDelete(task)}
                      className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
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