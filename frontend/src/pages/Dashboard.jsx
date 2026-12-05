import { Link } from 'react-router'
import useAuth from '../hooks/useAuth'

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth()

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

      {isLoading ? (
        <p className="mt-2 text-slate-500">Loading...</p>
      ) : user ? (
        <div className="mt-2">
          <p className="text-slate-700">
            Logged in as <strong>{user.username}</strong> ({user.role})
          </p>
          <button
            onClick={logout}
            className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Log out
          </button>
        </div>
      ) : (
        <p className="mt-2 text-slate-500">
          You are not logged in.{' '}
          <Link to="/login" className="text-blue-600 hover:underline">
            Log in
          </Link>
        </p>
      )}
    </div>
  )
}