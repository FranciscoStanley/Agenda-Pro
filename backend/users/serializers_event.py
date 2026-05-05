from rest_framework import serializers
from .models_event import Event
from .models import User

class EventSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)
    participants = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), many=True, required=False)

    class Meta:
        model = Event
        fields = [
            "id", "title", "description", "start", "end", "created_by", "created_by_username",
            "participants", "is_task", "is_meeting", "is_activity", "created_at", "updated_at"
        ]
        read_only_fields = ["id", "created_by", "created_by_username", "created_at", "updated_at"]
