from rest_framework import serializers

from users.models import User

from .models import Project


class ProjectSerializer(serializers.ModelSerializer):
    # The owner is set by the server from the logged-in user.
    owner = serializers.ReadOnlyField(source="owner.username")
    members = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        required=False,
    )

    class Meta:
        model = Project
        fields = (
            "id",
            "name",
            "description",
            "status",
            "owner",
            "members",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")