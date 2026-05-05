from core.repositories.user_repository import UserRepository
from users.models import User as DjangoUser
from core.domain.user import User

class UserRepositoryImpl(UserRepository):
    def get_by_username(self, username: str):
        try:
            return DjangoUser.objects.get(username=username)
        except DjangoUser.DoesNotExist:
            return None
