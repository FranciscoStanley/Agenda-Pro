from django.db import models
from django.conf import settings

class Event(models.Model):
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    start = models.DateTimeField()
    end = models.DateTimeField()
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="events")
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="participating_events", blank=True)
    is_task = models.BooleanField(default=False)
    is_meeting = models.BooleanField(default=False)
    is_activity = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
