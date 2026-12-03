from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied

from projects.permissions import is_admin

from .models import Task
from .permissions import TaskPermission
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    """List, create, view, update and delete tasks."""

    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated, TaskPermission]

    def get_queryset(self):
        user = self.request.user
        queryset = Task.objects.select_related("project", "assignee", "created_by")

        # Show only tasks from projects the user owns or belongs to.
        if not is_admin(user):
            queryset = queryset.filter(
                Q(project__owner=user) | Q(project__members=user)
            ).distinct()

        # Optional filters: ?project=1&assignee=2&status=todo&priority=high
        params = self.request.query_params
        for field in ("project", "assignee"):
            value = params.get(field)
            if value:
                if value.isdigit():
                    queryset = queryset.filter(**{f"{field}_id": value})
                else:
                    queryset = queryset.none()
        for field in ("status", "priority"):
            value = params.get(field)
            if value:
                queryset = queryset.filter(**{field: value})

        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        project = serializer.validated_data["project"]
        if not (is_admin(user) or project.owner_id == user.id):
            raise PermissionDenied(
                "Only the project owner or an admin can create tasks."
            )
        serializer.save(created_by=user)