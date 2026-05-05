
from rest_framework import serializers
from .models import User



class UserListSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "username", "first_name", "display_name", "email", "is_active", "is_staff", "is_superuser", "role",
            "rbac_role", "theme", "email_notifications",
            "can_access_agenda", "can_access_kanban", "can_access_users", "can_access_settings"
        ]

    def get_role(self, obj):
        if obj.is_superuser:
            return "superuser"
        if obj.is_staff:
            return "admin"
        return obj.rbac_role or "user"

    def get_display_name(self, obj):
        return obj.first_name or obj.username

# Serializer para atualizar preferências
class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id", "username", "first_name", "email", "theme", "email_notifications", "rbac_role",
            "can_access_agenda", "can_access_kanban", "can_access_users", "can_access_settings"
        ]


class UserManageSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=False)
    role = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "first_name", "email", "password", "is_active", "rbac_role", "role",
            "theme", "email_notifications", "can_access_agenda", "can_access_kanban",
            "can_access_users", "can_access_settings"
        ]

    def get_role(self, obj):
        if obj.is_superuser:
            return "superuser"
        if obj.is_staff:
            return "admin"
        return obj.rbac_role or "user"

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        next_role = validated_data.get("rbac_role")

        # Keep Django staff/admin flags aligned with the selected role so
        # permissions and list rendering remain consistent after edits.
        if next_role is not None and not instance.is_superuser:
            instance.is_staff = next_role == "admin"

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class UserStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["is_active"]
from django.contrib.auth import authenticate
from rest_framework import serializers

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
