export function isAdmin(user) {
  return user?.role === 'admin'
}

// Admins and Project Managers can create projects.
export function canCreateProject(user) {
  return user?.role === 'admin' || user?.role === 'project_manager'
}

// Admins and the owner of a project can edit or delete it.
export function canManageProject(user, project) {
  return isAdmin(user) || project.owner === user?.username
}

// Admins and owners of at least one project can create tasks.
export function canCreateTask(user, projects) {
  return isAdmin(user) || projects.some((project) => project.owner_id === user?.id)
}

// Admins and the owner of the task's project can edit or delete any task.
// "projects" is the list of projects we know about.
export function canManageTask(user, task, projects) {
  if (isAdmin(user)) return true
  const project = projects.find((item) => item.id === task.project)
  return project?.owner_id === user?.id
}

// The assignee can change only the status of their own task.
export function canChangeStatus(user, task, projects) {
  return canManageTask(user, task, projects) || task.assignee === user?.id
}