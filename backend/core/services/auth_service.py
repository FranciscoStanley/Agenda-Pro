from rest_framework_simplejwt.tokens import AccessToken

class AuthService:
    def verify_password(self, user, password):
        # Usa check_password do modelo para validar senha
        return user.check_password(password)

    def generate_token(self, user):
        token = AccessToken.for_user(user)
        return str(token)
