from rest_framework import serializers

from projects.permissions import is_admin
from users.models import User

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    created_by = serializers.ReadOnlyField(source="created_by.username")
    assignee = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Task
        fields = (
            "id",
            "title",
            "description",
            "project",
            "assignee",
            "created_by",
            "priority",
            "status",
            "due_date",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate(self, attrs):
        user = self.context["request"].user
        project = attrs.get("project")

        if self.instance:
            project = self.instance.project

            if "project" in attrs and attrs["project"] != self.instance.project:
                raise serializers.ValidationError(
                    {"project": "A task cannot be moved to another project."}
                )

            # An assignee who is not the owner or an admin may change only the status.
            can_edit_everything = is_admin(user) or project.owner_id == user.id
            if not can_edit_everything and set(attrs) - {"status"}:
                raise serializers.ValidationError(
                    "You can only change the status of a task assigned to you."
                )

        # The assignee must belong to the project.
        assignee = attrs.get("assignee")
        if assignee is not None and project is not None:
            belongs_to_project = (
                assignee.id == project.owner_id
                or project.members.filter(pk=assignee.pk).exists()
            )
            if not belongs_to_project:
                raise serializers.ValidationError(
                    {"assignee": "The assignee must be the owner or a member of the project."}
                )

        return attrs