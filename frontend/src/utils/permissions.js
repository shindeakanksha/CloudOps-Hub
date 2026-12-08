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