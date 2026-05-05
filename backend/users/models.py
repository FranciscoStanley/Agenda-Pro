from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    # RBAC roles
    RBAC_ROLES = [
        ("admin", "Administrador"),
        ("manager", "Gerente"),
        ("user", "Usuário"),
    ]
    rbac_role = models.CharField(max_length=20, choices=RBAC_ROLES, default="user")

    # Preferências do usuário
    theme = models.CharField(max_length=20, default="light")
    email_notifications = models.BooleanField(default=True)
    can_access_agenda = models.BooleanField(default=True)
    can_access_kanban = models.BooleanField(default=True)
    can_access_users = models.BooleanField(default=True)
    can_access_settings = models.BooleanField(default=True)
