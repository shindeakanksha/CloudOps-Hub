import { Link } from 'react-router'

export default function Login() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-slate-800">Log in</h1>
        <p className="mt-2 text-slate-500">
          The login form will be added in the next steps.
        </p>
        <p className="mt-4 text-sm text-slate-600">
          No account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}