import { NavLink } from 'react-router'
import useAuth from '../hooks/useAuth'

const ROLE_LABELS = {
  admin: 'Admin',
  project_manager: 'Project Manager',
  member: 'Member',
}

// NavLink tells us when a link is the current page (isActive).
const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-md text-sm font-medium ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="bg-white shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <span className="mr-4 text-lg font-bold text-slate-800">
          CloudOps Hub
        </span>
        <NavLink to="/" end className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/projects" className={linkClass}>
          Projects
        </NavLink>
        <NavLink to="/tasks" className={linkClass}>
          Tasks
        </NavLink>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-slate-700">
            {user?.username}{' '}
            <span className="rounded bg-slate-200 px-2 py-0.5 text-xs">
              {ROLE_LABELS[user?.role] ?? user?.role}
            </span>
          </span>
          <button
            onClick={logout}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Log out
          </button>
        </div>
      </nav>
    </header>
  )
}