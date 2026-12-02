from rest_framework.permissions import SAFE_METHODS, BasePermission

from users.models import User


def is_admin(user):
    return user.is_superuser or user.role == User.Role.ADMIN


class ProjectPermission(BasePermission):
    """
    - Only Admins and Project Managers can create projects.
    - Everyone can read a project they can see (the view limits what they see).
    - Only Admins and the project owner can update or delete a project.
    """

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if request.method == "POST":
            return is_admin(user) or user.role == User.Role.PROJECT_MANAGER
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return is_admin(request.user) or obj.owner == request.user