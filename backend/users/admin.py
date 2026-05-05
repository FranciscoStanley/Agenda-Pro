from django.contrib import admin
from .models_kanban import KanbanTask
from .models_event import Event
from .models import User

@admin.register(KanbanTask)
class KanbanTaskAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "status", "created_by", "assigned_to", "created_at")
    search_fields = ("title", "description")
    list_filter = ("status", "created_by", "assigned_to")

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "start", "end", "created_by", "is_task", "is_meeting", "is_activity")
    search_fields = ("title", "description")
    list_filter = ("is_task", "is_meeting", "is_activity", "created_by")

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "email", "is_active", "is_staff", "is_superuser")
    search_fields = ("username", "email")
    list_filter = ("is_active", "is_staff", "is_superuser")