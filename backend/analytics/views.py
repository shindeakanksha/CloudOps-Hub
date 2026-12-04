from django.db.models import Count, F, Q
from rest_framework.response import Response
from rest_framework.views import APIView

from projects.models import Project
from projects.permissions import is_admin
from tasks.models import Task


class DashboardView(APIView):
    """
    Statistics for the logged-in user.
    Admins see everything. Others see only projects they own or belong to.
    """

    def get(self, request):
        user = request.user

        projects = Project.objects.all()
        if not is_admin(user):
            projects = projects.filter(Q(owner=user) | Q(members=user)).distinct()

        tasks = Task.objects.filter(project__in=projects)

        total_tasks = tasks.count()
        completed_tasks = tasks.filter(status=Task.Status.DONE).count()

        # Start every status and priority at 0 so the response always has all keys.
        tasks_by_status = {value: 0 for value in Task.Status.values}
        for row in tasks.values("status").annotate(total=Count("id")):
            tasks_by_status[row["status"]] = row["total"]

        tasks_by_priority = {value: 0 for value in Task.Priority.values}
        for row in tasks.values("priority").annotate(total=Count("id")):
            tasks_by_priority[row["priority"]] = row["total"]

        recent_tasks = list(
            tasks.order_by("-updated_at")
            .values(
                "id",
                "title",
                "status",
                "priority",
                "updated_at",
                project_name=F("project__name"),
            )[:5]
        )

        return Response(
            {
                "total_projects": projects.count(),
                "total_tasks": total_tasks,
                "completed_tasks": completed_tasks,
                "pending_tasks": total_tasks - completed_tasks,
                "tasks_by_status": tasks_by_status,
                "tasks_by_priority": tasks_by_priority,
                "recent_tasks": recent_tasks,
            }
        )