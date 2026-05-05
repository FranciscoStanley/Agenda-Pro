from abc import ABC, abstractmethod

class UserRepository(ABC):
    @abstractmethod
    def get_by_username(self, username: str):
        pass
