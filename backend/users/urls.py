from django.urls import path
from .views import LoginView, login_page, UserListView, UserStatusUpdateView, UserPreferencesView, UserDetailUpdateView
from .views_event import EventListCreateView, EventRetrieveUpdateDestroyView
from .views_kanban import KanbanTaskListCreateView, KanbanTaskRetrieveUpdateDestroyView, KanbanTaskReorderView

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('login-page/', login_page, name='login-page'),
    path('list/', UserListView.as_view(), name='user-list'),
    path('status/<int:user_id>/', UserStatusUpdateView.as_view(), name='user-status-update'),
    path('users/<int:user_id>/', UserDetailUpdateView.as_view(), name='user-detail-update'),
    path('preferences/', UserPreferencesView.as_view(), name='user-preferences'),
    path('agenda/', EventListCreateView.as_view(), name='agenda-list-create'),
    path('agenda/<int:pk>/', EventRetrieveUpdateDestroyView.as_view(), name='agenda-detail'),
    path('kanban/', KanbanTaskListCreateView.as_view(), name='kanban-list-create'),
    path('kanban/reorder/', KanbanTaskReorderView.as_view(), name='kanban-reorder'),
    path('kanban/<int:pk>/', KanbanTaskRetrieveUpdateDestroyView.as_view(), name='kanban-detail'),
]
