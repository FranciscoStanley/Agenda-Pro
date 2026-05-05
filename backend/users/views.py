from django.shortcuts import render
def login_page(request):
    return render(request, 'users/login.html')
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import LoginSerializer, UserListSerializer, UserStatusUpdateSerializer, UserPreferencesSerializer, UserManageSerializer
from rest_framework.permissions import IsAuthenticated, BasePermission

# Permissões RBAC customizadas
class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) == "admin"
        )

class IsManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_superuser
            or request.user.is_staff
            or getattr(request.user, 'rbac_role', None) in ["admin", "manager"]
        )

class IsSelfOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        return getattr(request.user, 'rbac_role', None) == "admin" or obj == request.user


class HasAgendaAccess(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "can_access_agenda", True)


class HasKanbanAccess(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "can_access_kanban", True)


class HasUsersAccess(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "can_access_users", True)

# Endpoint para preferências do usuário autenticado
class UserPreferencesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserPreferencesSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        # Só admin pode alterar rbac_role, usuário só pode alterar suas próprias preferências
        data = request.data.copy()
        restricted_fields = [
            "rbac_role", "can_access_agenda", "can_access_kanban", "can_access_users",
            "can_access_settings", "is_active"
        ]
        if not IsAdmin().has_permission(request, self):
            for field in restricted_fields:
                data.pop(field, None)
        serializer = UserPreferencesSerializer(request.user, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
# from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import User

# Listar todos os usuários (apenas admin e manager)
class UserListView(APIView):
    permission_classes = [IsAuthenticated, HasUsersAccess, IsManager]
    def get(self, request):
        users = User.objects.all().order_by("id")
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)

# Ativar/desativar usuário (apenas admin)
class UserStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, HasUsersAccess, IsAdmin]
    def patch(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"error": "Usuário não encontrado"}, status=404)
        serializer = UserStatusUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)


class UserDetailUpdateView(APIView):
    permission_classes = [IsAuthenticated, HasUsersAccess, IsAdmin]

    def patch(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"error": "Usuário não encontrado"}, status=404)

        serializer = UserManageSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserManageSerializer(user).data)
        return Response(serializer.errors, status=400)
from core.usecases.login_user import LoginUserUseCase
from core.services.auth_service import AuthService
from infrastructure.orm.user_repository_impl import UserRepositoryImpl

class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            username = serializer.validated_data['username']
            password = serializer.validated_data['password']
            user_repo = UserRepositoryImpl()
            auth_service = AuthService()
            usecase = LoginUserUseCase(user_repo, auth_service)
            # Debug extra: checar se usuário existe
            from django.contrib.auth import get_user_model
            User = get_user_model()
            try:
                user = User.objects.get(username=username)
            except User.DoesNotExist:
                return Response({'error': f'Usuário {username} não existe'}, status=status.HTTP_401_UNAUTHORIZED)
            # Debug extra: checar se senha está correta
            if not user.check_password(password):
                return Response({'error': 'Senha incorreta'}, status=status.HTTP_401_UNAUTHORIZED)
            token = usecase.execute(username, password)
            if token:
                return Response({'token': token}, status=status.HTTP_200_OK)
            return Response({'error': 'Credenciais inválidas'}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
