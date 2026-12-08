from rest_framework import serializers

from users.models import User

from .models import Project


class ProjectSerializer(serializers.ModelSerializer):
    # The owner is set by the server from the logged-in user.
    owner = serializers.ReadOnlyField(source="owner.username")
    owner_id = serializers.ReadOnlyField()
    members = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        required=False,
    )
    # Readable list of members, so the frontend can show names.
    member_details = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = (
            "id",
            "name",
            "description",
            "status",
            "owner",
            "owner_id",
            "members",
            "member_details",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_member_details(self, obj):
        return [
            {"id": member.id, "username": member.username}
            for member in obj.members.all()
        ]