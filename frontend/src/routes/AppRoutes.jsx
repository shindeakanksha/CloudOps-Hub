import { Route, Routes } from 'react-router'
import Layout from '../components/Layout'
import Dashboard from '../pages/Dashboard'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Projects from '../pages/Projects'
import Register from '../pages/Register'
import Tasks from '../pages/Tasks'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Pages without the navigation bar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages inside the layout (navigation bar on top) */}
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/tasks" element={<Tasks />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}