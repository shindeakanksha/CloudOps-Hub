import { Navigate, Outlet, useLocation } from 'react-router'
import useAuth from '../hooks/useAuth'

// Shows the page only to logged-in users. Everyone else goes to /login.
export default function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  // Wait until we know whether the saved token is valid.
  if (isLoading) {
    return <p className="p-6 text-slate-500">Loading...</p>
  }

  if (!user) {
    // "from" remembers the page the user wanted, so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}