from django.db.models import Q
from rest_framework import permissions, viewsets

from .models import Project
from .permissions import ProjectPermission, is_admin
from .serializers import ProjectSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    """List, create, view, update and delete projects."""

    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated, ProjectPermission]

    def get_queryset(self):
        user = self.request.user
        queryset = Project.objects.select_related("owner").prefetch_related("members")
        if is_admin(user):
            return queryset
        # Everyone else sees only projects they own or belong to.
        return queryset.filter(Q(owner=user) | Q(members=user)).distinct()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)