import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useAuth from '../hooks/useAuth'
import * as authService from '../services/authService'

const FIELDS = [
  { name: 'username', label: 'Username', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password' },
]

// Turns the backend error object into a simple list of messages.
// Example: { password: ["This password is too common."] } -> ["password: This password is too common."]
function collectErrors(error) {
  const data = error.response?.data
  if (!data || typeof data !== 'object') {
    return ['Cannot reach the server. Is the backend running?']
  }
  return Object.entries(data).flatMap(([field, messages]) =>
    [].concat(messages).map((message) => `${field}: ${message}`),
  )
}

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrors([])

    if (form.password !== form.confirmPassword) {
      setErrors(['Passwords do not match.'])
      return
    }

    setIsSubmitting(true)
    try {
      await authService.register({
        username: form.username,
        email: form.email,
        password: form.password,
      })
      // Log the new user in right away.
      await login(form.username, form.password)
      navigate('/', { replace: true })
    } catch (err) {
      setErrors(collectErrors(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md"
      >
        <h1 className="text-2xl font-bold text-slate-800">Create account</h1>

        {errors.length > 0 && (
          <ul className="mt-4 list-disc rounded-md bg-red-50 p-3 pl-7 text-sm text-red-700">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}

        {FIELDS.map((field) => (
          <label
            key={field.name}
            className="mt-4 block text-sm font-medium text-slate-700"
          >
            {field.label}
            <input
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </label>
        ))}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full rounded-md bg-slate-900 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Creating account...' : 'Register'}
        </button>

        <p className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  )
}