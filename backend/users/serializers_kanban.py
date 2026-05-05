from rest_framework import serializers
from .models_kanban import KanbanTask
from .models import User

class KanbanTaskSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)
    assigned_to_username = serializers.CharField(source="assigned_to.username", read_only=True, default=None)
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), required=False, allow_null=True)

    class Meta:
        model = KanbanTask
        fields = [
            "id", "title", "description", "status", "position", "created_by", "created_by_username",
            "assigned_to", "assigned_to_username", "created_at", "updated_at"
        ]
        read_only_fields = ["id", "created_by", "created_by_username", "created_at", "updated_at"]
