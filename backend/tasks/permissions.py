from rest_framework.permissions import SAFE_METHODS, BasePermission

from projects.permissions import is_admin


class TaskPermission(BasePermission):
    """
    - Everyone who can see a task can read it.
    - Admins and the project owner can change or delete any task.
    - The assignee can update their own task (the serializer limits this to status).
    """

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        user = request.user
        if request.method in SAFE_METHODS:
            return True
        if is_admin(user) or obj.project.owner_id == user.id:
            return True
        if request.method in ("PUT", "PATCH"):
            return obj.assignee_id == user.id
        return False