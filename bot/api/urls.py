# ============================================================================
# API URLS
# ============================================================================

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    LogoutView,
    UserProfileView,
    TicketViewSet,
    StatsView,
    ClassifyView,
)

router = DefaultRouter()
router.register(r'tickets', TicketViewSet, basename='ticket')

app_name = 'api'

urlpatterns = [
    # Auth
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # User
    path('user/profile/', UserProfileView.as_view(), name='profile'),
    
    # Tickets (via router)
    path('', include(router.urls)),
    
    # Stats
    path('stats/dashboard/', StatsView.as_view(), name='stats'),
    
    # IA Classification
    path('classify/', ClassifyView.as_view(), name='classify'),
]
