import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-slate-800">404</h1>
        <p className="mt-2 text-slate-500">This page does not exist.</p>
        <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
          Go to the dashboard
        </Link>
      </div>
    </div>
  )
}