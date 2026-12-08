import { useState } from 'react'
import { createTask } from '../services/taskService'
import { collectErrors } from '../utils/errors'
import { PRIORITY_LABELS } from '../utils/labels'

export default function TaskForm({ projects, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    project: projects[0]?.id ?? '',
    assignee: '',
    priority: 'medium',
    due_date: '',
  })
  const [errors, setErrors] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedProject = projects.find(
    (project) => String(project.id) === String(form.project),
  )

  // People who can be assigned: the owner and the members.
  const people = selectedProject
    ? [
        { id: selectedProject.owner_id, username: selectedProject.owner },
        ...selectedProject.member_details,
      ].filter(
        (person, index, all) =>
          all.findIndex((other) => other.id === person.id) === index,
      )
    : []

  const handleChange = (event) => {
    const { name, value } = event.target
    // Changing the project clears the assignee, because the people differ.
    setForm({ ...form, [name]: value, ...(name === 'project' && { assignee: '' }) })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrors([])
    setIsSubmitting(true)
    try {
      await createTask({
        title: form.title,
        description: form.description,
        project: Number(form.project),
        assignee: form.assignee ? Number(form.assignee) : null,
        priority: form.priority,
        due_date: form.due_date || null,
      })
      setForm({ ...form, title: '', description: '', assignee: '', due_date: '' })
      onCreated()
    } catch (err) {
      setErrors(collectErrors(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2'

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-800">Create a task</h2>

      {errors.length > 0 && (
        <ul className="mt-3 list-disc rounded-md bg-red-50 p-3 pl-7 text-sm text-red-700">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Title
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className={fieldClass}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Project
          <select
            name="project"
            value={form.project}
            onChange={handleChange}
            required
            className={fieldClass}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Assignee
          <select
            name="assignee"
            value={form.assignee}
            onChange={handleChange}
            className={fieldClass}
          >
            <option value="">Unassigned</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.username}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Priority
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className={fieldClass}
          >
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Due date
          <input
            type="date"
            name="due_date"
            value={form.due_date}
            onChange={handleChange}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="mt-3 block text-sm font-medium text-slate-700">
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={2}
          className={fieldClass}
        />
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Create task'}
      </button>
    </form>
  )
}