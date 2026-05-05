class LoginUserUseCase:
    def __init__(self, user_repository, auth_service):
        self.user_repository = user_repository
        self.auth_service = auth_service

    def execute(self, username, password):
        user = self.user_repository.get_by_username(username)
        if user and self.auth_service.verify_password(user, password):
            return self.auth_service.generate_token(user)
        return None
