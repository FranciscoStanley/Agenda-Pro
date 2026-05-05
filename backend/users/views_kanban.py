from rest_framework import generics, permissions
from rest_framework.permissions import BasePermission


class IsAdminOrManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) in ["admin", "manager"]
        )


class HasKanbanAccess(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "can_access_kanban", True)

class IsOwnerOrAdminOrManager(BasePermission):
    def has_object_permission(self, request, view, obj):
        return (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) in ["admin", "manager"]
            or obj.created_by == request.user
            or (hasattr(obj, 'assigned_to') and obj.assigned_to == request.user)
        )
from .models_kanban import KanbanTask
from .serializers_kanban import KanbanTaskSerializer


class KanbanTaskListCreateView(generics.ListCreateAPIView):
    serializer_class = KanbanTaskSerializer
    permission_classes = [permissions.IsAuthenticated, HasKanbanAccess]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.is_staff or getattr(user, 'rbac_role', None) in ["admin", "manager"]:
            return KanbanTask.objects.all()
        return KanbanTask.objects.filter(created_by=user) | KanbanTask.objects.filter(assigned_to=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class KanbanTaskRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = KanbanTaskSerializer
    permission_classes = [permissions.IsAuthenticated, HasKanbanAccess, IsOwnerOrAdminOrManager]
    queryset = KanbanTask.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or user.is_staff or getattr(user, 'rbac_role', None) in ["admin", "manager"]:
            return KanbanTask.objects.all()
        return KanbanTask.objects.filter(created_by=user) | KanbanTask.objects.filter(assigned_to=user)
