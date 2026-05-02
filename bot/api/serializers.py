# ============================================================================
# SERIALIZERS - Convertir modelos a JSON para API
# ============================================================================

from rest_framework import serializers
from django.contrib.auth.models import User
from ..models import TelegramUser, Conversation, Message, Ticket, TicketUpdate, TicketRating


# ============================================================================
# TELEGRAM USER SERIALIZER
# ============================================================================

class TelegramUserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = TelegramUser
        fields = ['id', 'telegram_id', 'username', 'first_name', 'last_name', 'full_name', 'is_technician', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()


# ============================================================================
# USER PROFILE SERIALIZER (Django User + TelegramUser)
# ============================================================================

class UserProfileSerializer(serializers.ModelSerializer):
    telegram_user = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'telegram_user']
        read_only_fields = ['id', 'is_staff']

    def get_telegram_user(self, obj):
        telegram_user = TelegramUser.objects.filter(username=obj.username).first()
        if not telegram_user:
            return None
        return TelegramUserSerializer(telegram_user).data


# ============================================================================
# MESSAGE SERIALIZER
# ============================================================================

class MessageSerializer(serializers.ModelSerializer):
    sender_display = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source='timestamp', read_only=True)  # Map timestamp -> created_at
    
    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_display', 'text', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_sender_display(self, obj):
        displays = {
            'user': '👤 Usuario',
            'bot': '🤖 Bot',
            'technician': '🔧 Técnico',
        }
        return displays.get(obj.sender, obj.sender)


# ============================================================================
# TICKET UPDATE SERIALIZER (Audit Trail)
# ============================================================================

class TicketUpdateSerializer(serializers.ModelSerializer):
    changed_by_display = serializers.SerializerMethodField()
    action_display = serializers.SerializerMethodField()
    
    class Meta:
        model = TicketUpdate
        fields = ['id', 'action', 'action_display', 'changed_by', 'changed_by_display', 
                  'old_value', 'new_value', 'note', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_changed_by_display(self, obj):
        return obj.changed_by.first_name if obj.changed_by.first_name else obj.changed_by.username
    
    def get_action_display(self, obj):
        actions = {
            'assigned': '🔗 Asignado',
            'status_changed': '📋 Estado cambiado',
            'priority_changed': '⚠️ Prioridad cambiada',
            'note_added': '📝 Nota agregada',
            'resolved': '✅ Resuelto',
        }
        return actions.get(obj.action, obj.action)


# ============================================================================
# CONVERSATION SERIALIZER
# ============================================================================

class ConversationSerializer(serializers.ModelSerializer):
    updates = TicketUpdateSerializer(source='ticket.updates', many=True, read_only=True)
    
    class Meta:
        model = Conversation
        fields = ['id', 'user', 'status', 'flow_state', 'created_at', 'updated_at', 'updates']
        read_only_fields = ['id', 'created_at', 'updated_at', 'flow_state']


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Conversation completa con todos los mensajes para técnico"""
    messages = MessageSerializer(source='messages', many=True, read_only=True)
    user_info = TelegramUserSerializer(source='user', read_only=True)
    
    class Meta:
        model = Conversation
        fields = ['id', 'user', 'user_info', 'status', 'flow_state', 'messages', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'messages', 'created_at', 'updated_at']


# ============================================================================
# TICKET SERIALIZER (Main)
# ============================================================================

class TicketListSerializer(serializers.ModelSerializer):
    """Lista simplificada de tickets"""
    category_display = serializers.SerializerMethodField()
    priority_display = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    assignee_name = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()
    has_rating = serializers.SerializerMethodField()
    
    class Meta:
        model = Ticket
        fields = ['id', 'title', 'description', 'category', 'category_display', 'subcategory', 'location',
                  'priority', 'priority_display', 'status', 'status_display', 
                  'assigned_to', 'assignee_name', 'user_name', 'has_rating', 'resolution_notes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'title', 'category', 'category_display', 'subcategory', 'location', 'created_at', 'updated_at', 'status_display', 'assignee_name', 'user_name', 'has_rating']
    
    def get_priority_display(self, obj):
        priorities = {
            'low': '🟢 Baja',
            'medium': '🟡 Media',
            'high': '🔴 Alta',
            'urgent': '🔴🔴 Urgente',
        }
        return priorities.get(obj.priority, obj.priority)

    def get_category_display(self, obj):
        return obj.category or ''
    
    def get_status_display(self, obj):
        statuses = {
            'open': '🆕 Abierto',
            'assigned': '📋 Asignado',
            'in_progress': '⚙️ En progreso',
            'closed': '✅ Cerrado',
        }
        return statuses.get(obj.status, obj.status)
    
    def get_assignee_name(self, obj):
        if obj.assigned_to:
            return obj.assigned_to.first_name or obj.assigned_to.username
        return None
    
    def get_user_name(self, obj):
        return obj.conversation.user.first_name or obj.conversation.user.username

    def get_has_rating(self, obj):
        return hasattr(obj, 'rating')


class TicketCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear tickets sin bloquear campos editables del formulario"""

    class Meta:
        model = Ticket
        fields = ['id', 'title', 'description', 'category', 'subcategory', 'location', 'priority']
        read_only_fields = ['id']


class TicketDetailSerializer(serializers.ModelSerializer):
    """Detalle completo de ticket con mensajes y cambios"""
    messages = MessageSerializer(source='conversation.messages', many=True, read_only=True)
    updates = TicketUpdateSerializer(many=True, read_only=True)
    category_display = serializers.SerializerMethodField()
    priority_display = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    assignee_name = serializers.SerializerMethodField()
    user_info = TelegramUserSerializer(source='conversation.user', read_only=True)
    time_since_created = serializers.SerializerMethodField()
    has_rating = serializers.SerializerMethodField()
    
    class Meta:
        model = Ticket
        fields = ['id', 'title', 'description', 'category', 'category_display', 'subcategory', 
                  'location', 'priority', 'priority_display', 'status', 'status_display',
                  'assigned_to', 'assignee_name', 'user_info', 'created_at', 'updated_at',
                  'time_since_created', 'messages', 'updates', 'has_rating']
        read_only_fields = ['id', 'title', 'category', 'subcategory', 'location', 
                           'created_at', 'updated_at', 'messages']
    
    def get_priority_display(self, obj):
        priorities = {
            'low': '🟢 Baja',
            'medium': '🟡 Media',
            'high': '🔴 Alta',
            'urgent': '🔴🔴 Urgente',
        }
        return priorities.get(obj.priority, obj.priority)

    def get_category_display(self, obj):
        return obj.category or ''
    
    def get_status_display(self, obj):
        statuses = {
            'open': '🆕 Abierto',
            'assigned': '📋 Asignado',
            'in_progress': '⚙️ En progreso',
            'closed': '✅ Cerrado',
        }
        return statuses.get(obj.status, obj.status)
    
    def get_assignee_name(self, obj):
        if obj.assigned_to:
            return obj.assigned_to.first_name or obj.assigned_to.username
        return None
    
    def get_time_since_created(self, obj):
        from django.utils import timezone
        delta = timezone.now() - obj.created_at
        
        hours = delta.total_seconds() // 3600
        if hours < 1:
            minutes = delta.total_seconds() // 60
            return f"{int(minutes)}m"
        elif hours < 24:
            return f"{int(hours)}h"
        else:
            days = hours // 24
            return f"{int(days)}d"

    def get_has_rating(self, obj):
        return hasattr(obj, 'rating')


class TicketUpdateSerializer_Create(serializers.ModelSerializer):
    """Para crear/actualizar tickets vía API"""
    
    class Meta:
        model = Ticket
        fields = ['priority', 'status', 'assigned_to']


# ============================================================================
# TICKET RATING SERIALIZER
# ============================================================================

class TicketRatingSerializer(serializers.ModelSerializer):
    """Serializer para crear y obtener calificaciones de tickets"""
    stars_display = serializers.SerializerMethodField()
    
    class Meta:
        model = TicketRating
        fields = ['id', 'ticket', 'stars', 'stars_display', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_stars_display(self, obj):
        stars_text = {
            1: '⭐ Muy insatisfecho',
            2: '⭐⭐ Insatisfecho',
            3: '⭐⭐⭐ Neutral',
            4: '⭐⭐⭐⭐ Satisfecho',
            5: '⭐⭐⭐⭐⭐ Muy satisfecho',
        }
        return stars_text.get(obj.stars, f'{obj.stars}⭐')


# ============================================================================
# LOGIN SERIALIZER (JWT)
# ============================================================================

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=128, write_only=True)
