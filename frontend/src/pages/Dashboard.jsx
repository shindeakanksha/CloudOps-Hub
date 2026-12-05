import { useEffect, useState } from 'react'
import BreakdownCard from '../components/BreakdownCard'
import StatCard from '../components/StatCard'
import useAuth from '../hooks/useAuth'
import { getDashboard } from '../services/dashboardService'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // "ignore" stops an old request from updating the page after it was replaced.
    let ignore = false
    getDashboard()
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch(() => {
        if (!ignore) setError('Could not load the dashboard data.')
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
      <p className="mt-1 text-slate-500">Welcome back, {user?.username}.</p>

      {isLoading && <p className="mt-6 text-slate-500">Loading...</p>}

      {error && (
        <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total projects" value={data.total_projects} />
            <StatCard label="Total tasks" value={data.total_tasks} />
            <StatCard label="Completed tasks" value={data.completed_tasks} />
            <StatCard label="Pending tasks" value={data.pending_tasks} />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BreakdownCard
              title="Tasks by status"
              counts={data.tasks_by_status}
              labels={STATUS_LABELS}
            />
            <BreakdownCard
              title="Tasks by priority"
              counts={data.tasks_by_priority}
              labels={PRIORITY_LABELS}
            />
          </div>

          <div className="mt-4 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-800">Recent activity</h2>
            {data.recent_tasks.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No tasks yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {data.recent_tasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{task.title}</p>
                      <p className="text-sm text-slate-500">
                        {task.project_name} · updated{' '}
                        {new Date(task.updated_at).toLocaleString()}
                      </p>
                    </div>
                    <span className="rounded bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700">
                      {STATUS_LABELS[task.status] ?? task.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}