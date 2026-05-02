# ============================================================================
# CUSTOM PERMISSIONS
# ============================================================================

from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Permite que solo el dueño edite su propio ticket"""

    def _matches_current_user(self, request, obj):
        telegram_user = obj.conversation.user
        return (
            telegram_user.username == request.user.username or
            telegram_user.telegram_id == request.user.id
        )
    
    def has_object_permission(self, request, view, obj):
        # Lectura permitida para quienquiera
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Escritura: si es staff SIEMPRE permitido, o si es el dueño
        if request.user.is_staff:
            return True
        
        # Verificar si es el usuario dueño del ticket
        try:
            return self._matches_current_user(request, obj)
        except:
            return False


class IsStaffOrReadOnly(permissions.BasePermission):
    """Solo staff puede editar"""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class IsStaff(permissions.BasePermission):
    """Solo staff puede acceder"""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_staff
