from rest_framework import generics, permissions
from rest_framework.permissions import BasePermission


class IsAdminOrManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) in ["admin", "manager"]
        )


class HasAgendaAccess(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "can_access_agenda", True)

class IsOwnerOrAdminOrManager(BasePermission):
    def has_object_permission(self, request, view, obj):
        return (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) in ["admin", "manager"]
            or obj.created_by == request.user
            or (hasattr(obj, 'participants') and request.user in obj.participants.all())
        )
from .models_event import Event
from .serializers_event import EventSerializer


class EventListCreateView(generics.ListCreateAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated, HasAgendaAccess]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.is_staff or getattr(user, 'rbac_role', None) in ["admin", "manager"]:
            return Event.objects.all()
        return Event.objects.filter(participants=user) | Event.objects.filter(created_by=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class EventRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated, HasAgendaAccess, IsOwnerOrAdminOrManager]
    queryset = Event.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.is_staff or getattr(user, 'rbac_role', None) in ["admin", "manager"]:
            return Event.objects.all()
        return Event.objects.filter(participants=user) | Event.objects.filter(created_by=user)
