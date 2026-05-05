from rest_framework import generics, permissions
from rest_framework.permissions import BasePermission
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction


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


def get_accessible_kanban_tasks(user):
    if user.is_superuser or user.is_staff or getattr(user, 'rbac_role', None) in ["admin", "manager"]:
        return KanbanTask.objects.all()
    return KanbanTask.objects.filter(created_by=user) | KanbanTask.objects.filter(assigned_to=user)


class KanbanTaskListCreateView(generics.ListCreateAPIView):
    serializer_class = KanbanTaskSerializer
    permission_classes = [permissions.IsAuthenticated, HasKanbanAccess]

    def get_queryset(self):
        return get_accessible_kanban_tasks(self.request.user).order_by("status", "position", "id")

    def perform_create(self, serializer):
        next_position = KanbanTask.objects.filter(status=serializer.validated_data.get("status", "todo")).count()
        serializer.save(created_by=self.request.user, position=next_position)


class KanbanTaskRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = KanbanTaskSerializer
    permission_classes = [permissions.IsAuthenticated, HasKanbanAccess, IsOwnerOrAdminOrManager]
    queryset = KanbanTask.objects.all()

    def get_queryset(self):
        return get_accessible_kanban_tasks(self.request.user).order_by("status", "position", "id")


class KanbanTaskReorderView(APIView):
    permission_classes = [permissions.IsAuthenticated, HasKanbanAccess]

    def post(self, request):
        ordered_tasks = request.data.get("ordered_tasks", [])

        if not isinstance(ordered_tasks, list):
            return Response({"error": "ordered_tasks deve ser uma lista"}, status=status.HTTP_400_BAD_REQUEST)

        task_ids = [item.get("id") for item in ordered_tasks if isinstance(item, dict) and item.get("id") is not None]
        accessible_tasks = get_accessible_kanban_tasks(request.user).filter(id__in=task_ids)
        accessible_tasks_by_id = {task.id: task for task in accessible_tasks}

        if len(accessible_tasks_by_id) != len(task_ids):
            return Response({"error": "Uma ou mais tarefas não podem ser reordenadas"}, status=status.HTTP_403_FORBIDDEN)

        with transaction.atomic():
            for item in ordered_tasks:
                task = accessible_tasks_by_id[item["id"]]
                task.status = item.get("status", task.status)
                task.position = item.get("position", task.position)
                task.save(update_fields=["status", "position", "updated_at"])

        serializer = KanbanTaskSerializer(
            get_accessible_kanban_tasks(request.user).order_by("status", "position", "id"),
            many=True,
        )
        return Response(serializer.data, status=status.HTTP_200_OK)
