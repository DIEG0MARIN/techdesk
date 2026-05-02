from django.contrib import admin
from django.utils.html import format_html
from .models import TelegramUser, Conversation, Message, Ticket, TicketUpdate
from .handlers import notify_user_about_status_change, notify_technician_assignment


# ============================================================================
# TELEGRAM USERS
# ============================================================================

@admin.register(TelegramUser)
class TelegramUserAdmin(admin.ModelAdmin):
    list_display  = ['telegram_id', 'full_name', 'username_link', 'is_technician_display', 'created_at']
    list_filter   = ['is_technician', 'created_at']
    search_fields = ['username', 'first_name', 'last_name']
    readonly_fields = ['telegram_id', 'created_at']
    fieldsets = (
        ('Información de Telegram', {
            'fields': ('telegram_id', 'username', 'first_name', 'last_name')
        }),
        ('Rol', {
            'fields': ('is_technician',)
        }),
        ('Fechas', {
            'fields': ('created_at',)
        }),
    )
    
    def full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()
    full_name.short_description = 'Nombre Completo'
    
    def username_link(self, obj):
        return f"@{obj.username}" if obj.username else "—"
    username_link.short_description = 'Usuario'
    
    def is_technician_display(self, obj):
        if obj.is_technician:
            return format_html('<span style="color: green; font-weight: bold;">✓ Técnico</span>')
        return format_html('<span style="color: gray;">Usuario</span>')
    is_technician_display.short_description = 'Rol'


# ============================================================================
# CONVERSATIONS
# ============================================================================

@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display  = ['id', 'user', 'status_display', 'flow_state', 'created_at', 'updated_at']
    list_filter   = ['status', 'flow_state', 'created_at']
    search_fields = ['user__username', 'user__first_name', 'user__last_name']
    readonly_fields = ['id', 'created_at', 'updated_at']
    
    def status_display(self, obj):
        colors = {
            'open': 'blue',
            'pending': 'orange',
            'closed': 'green',
            'escalated': 'red'
        }
        color = colors.get(obj.status, 'black')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_display.short_description = 'Estado'


# ============================================================================
# MESSAGES
# ============================================================================

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display  = ['id', 'conversation', 'sender_display', 'text_preview', 'timestamp']
    list_filter   = ['sender', 'timestamp']
    search_fields = ['conversation__user__username', 'text']
    readonly_fields = ['conversation', 'sender', 'text', 'timestamp']
    
    def has_add_permission(self, request):
        # No permitir crear mensajes desde admin (son autogenerados por el bot)
        return False
    
    def sender_display(self, obj):
        if obj.sender == 'bot':
            return format_html('<span style="color: blue; font-weight: bold;">🤖 Bot</span>')
        return format_html('<span style="color: green;">👤 Usuario</span>')
    sender_display.short_description = 'De'
    
    def text_preview(self, obj):
        text = obj.text[:100]
        if len(obj.text) > 100:
            text += '...'
        return text
    text_preview.short_description = 'Mensaje'


# ============================================================================
# TICKET UPDATES (Historial de cambios)
# ============================================================================

class TicketUpdateInline(admin.TabularInline):
    """Muestra el historial de cambios de cada ticket en línea"""
    model = TicketUpdate
    extra = 0
    readonly_fields = ['action', 'changed_by', 'old_value', 'new_value', 'note', 'created_at']
    fields = ['action', 'changed_by', 'old_value', 'new_value', 'note', 'created_at']
    
    def has_add_permission(self, request, obj=None):
        # No permitir agregar cambios manualmente desde aquí
        return False
    
    def has_delete_permission(self, request, obj=None):
        # No permitir eliminar historial (auditoría)
        return False


@admin.register(TicketUpdate)
class TicketUpdateAdmin(admin.ModelAdmin):
    list_display  = ['ticket', 'action_display', 'changed_by', 'created_at']
    list_filter   = ['action', 'created_at']
    search_fields = ['ticket__title', 'changed_by__username']
    readonly_fields = ['ticket', 'action', 'changed_by', 'old_value', 'new_value', 'note', 'created_at']
    
    def has_add_permission(self, request):
        # Los cambios se crean automáticamente
        return False
    
    def has_delete_permission(self, request, obj=None):
        # No permitir eliminar historial (auditoría importante)
        return False
    
    def action_display(self, obj):
        actions_colors = {
            'assigned': 'blue',
            'status_changed': 'orange',
            'priority_changed': 'purple',
            'note_added': 'gray',
            'resolved': 'green'
        }
        color = actions_colors.get(obj.action, 'black')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_action_display()
        )
    action_display.short_description = 'Acción'


# ============================================================================
# TICKETS (PANEL PRINCIPAL PARA TÉCNICOS)
# ============================================================================

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = [
        'ticket_id_display',
        'title_display',
        'category_display',
        'priority_display',
        'status_display',
        'assigned_to_display',
        'solicitante',
        'time_since_created'
    ]
    
    list_filter = [
        'status',
        'priority',
        'category',
        'assigned_to',
        'created_at',
    ]
    
    search_fields = [
        'title',
        'description',
        'category',
        'subcategory',
        'location',
        'conversation__user__username',
        'conversation__user__first_name'
    ]
    
    readonly_fields = [
        'conversation',
        'title',
        'description',
        'category',
        'subcategory',
        'location',
        'conversation_user',
        'created_at',
        'updated_at',
        'conversation_messages'
    ]
    
    fieldsets = (
        ('📋 Información del Ticket', {
            'fields': (
                'conversation',
                'conversation_user',
                'title',
                'description',
            )
        }),
        ('🏷️ Categorización', {
            'fields': (
                'category',
                'subcategory',
                'location',
            )
        }),
        ('⚙️ Gestión', {
            'fields': (
                'priority',
                'status',
                'assigned_to',
            )
        }),
        ('📅 Fechas', {
            'fields': (
                'created_at',
                'updated_at',
            )
        }),
        ('💬 Historial de Mensajes', {
            'fields': (
                'conversation_messages',
            ),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [TicketUpdateInline]
    
    actions = [
        'action_assign_to_me',
        'action_mark_in_progress',
        'action_mark_resolved',
    ]
    
    # ========================================================================
    # MÉTODOS DISPLAY (Mostrar información formateada)
    # ========================================================================
    
    def ticket_id_display(self, obj):
        return format_html(
            '<strong style="font-size: 14px;">#{}</strong>',
            obj.id
        )
    ticket_id_display.short_description = '#'
    
    def title_display(self, obj):
        return obj.title[:60]
    title_display.short_description = 'Título'
    
    def category_display(self, obj):
        return obj.category or '—'
    category_display.short_description = 'Categoría'
    
    def priority_display(self, obj):
        colors = {
            'low': 'green',
            'medium': 'orange',
            'high': 'red',
            'urgent': 'darkred'
        }
        emojis = {
            'low': '🟢',
            'medium': '🟡',
            'high': '🔴',
            'urgent': '🔴🔴'
        }
        color = colors.get(obj.priority, 'black')
        emoji = emojis.get(obj.priority, '')
        display_text = f"{emoji} {obj.get_priority_display()}"
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            display_text
        )
    priority_display.short_description = 'Prioridad'
    
    def status_display(self, obj):
        colors = {
            'open': 'blue',
            'assigned': 'orange',
            'in_progress': 'purple',
            'closed': 'green'
        }
        emojis = {
            'open': '🆕',
            'assigned': '📋',
            'in_progress': '⚙️',
            'closed': '✅'
        }
        color = colors.get(obj.status, 'black')
        emoji = emojis.get(obj.status, '')
        display_text = f"{emoji} {obj.get_status_display()}"
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            display_text
        )
    status_display.short_description = 'Estado'
    
    def assigned_to_display(self, obj):
        if obj.assigned_to:
            return format_html(
                '<span style="background-color: lightblue; padding: 3px 8px; border-radius: 3px;">'
                '{}'
                '</span>',
                obj.assigned_to.first_name or obj.assigned_to.username
            )
        return format_html('<span style="color: gray;">Sin asignar</span>')
    assigned_to_display.short_description = 'Asignado a'
    
    def solicitante(self, obj):
        user = obj.conversation.user
        return f"{user.first_name} {user.last_name}".strip() or user.username
    solicitante.short_description = 'Solicitante'
    
    def time_since_created(self, obj):
        from django.utils import timezone
        from datetime import timedelta
        
        now = timezone.now()
        diff = now - obj.created_at
        
        if diff < timedelta(hours=1):
            minutes = int(diff.total_seconds() / 60)
            return format_html('<span style="color: red; font-weight: bold;">Hace {}m</span>', minutes)
        elif diff < timedelta(days=1):
            hours = int(diff.total_seconds() / 3600)
            return format_html('<span style="color: orange;">Hace {}h</span>', hours)
        else:
            days = diff.days
            return format_html('<span style="color: gray;">Hace {}d</span>', days)
    time_since_created.short_description = 'Creado hace'
    
    def conversation_user(self, obj):
        user = obj.conversation.user
        return format_html(
            '<strong>{} {}</strong> (@{})<br><small>ID: {}</small>',
            user.first_name,
            user.last_name,
            user.username,
            user.telegram_id
        )
    conversation_user.short_description = 'Usuario'
    
    def conversation_messages(self, obj):
        """Muestra todos los mensajes de la conversación"""
        messages = obj.conversation.messages.all()
        if not messages:
            return "No hay mensajes"
        
        html = '<div style="background: #f5f5f5; padding: 10px; border-radius: 5px; max-height: 400px; overflow-y: auto;">'
        for msg in messages:
            sender_str = '🤖 Bot' if msg.sender == 'bot' else '👤 Usuario'
            time_str = msg.timestamp.strftime("%Y-%m-%d %H:%M")
            html += f'<p style="margin: 5px 0;"><strong>{sender_str}</strong> ({time_str})<br><small>{msg.text}</small></p>'
        html += '</div>'
        return format_html(html)
    conversation_messages.short_description = 'Mensajes'
    
    # ========================================================================
    # ACCIONES PERSONALIZADAS
    # ========================================================================
    
    def action_assign_to_me(self, request, queryset):
        """Asignar tickets seleccionados al técnico actual"""
        user_technician = TelegramUser.objects.filter(
            telegram_id=request.user.id
        ).first()
        
        if not user_technician:
            self.message_user(
                request,
                '❌ Tu usuario Telegram no está vinculado en el sistema.',
                level='error'
            )
            return
        
        count = 0
        for ticket in queryset:
            if ticket.status == 'open':
                ticket.assigned_to = user_technician
                ticket.status = 'assigned'
                ticket.save()
                
                # Registrar cambio en historial
                TicketUpdate.objects.create(
                    ticket=ticket,
                    action='assigned',
                    changed_by=user_technician,
                    new_value=user_technician.first_name,
                    note=f'Asignado por {request.user.username}'
                )
                
                # Notificar al usuario vía Telegram
                notify_user_about_status_change(
                    ticket,
                    f"Tu ticket #{ticket.id} ha sido asignado a {user_technician.first_name}. "
                    f"🔧 Nuestro equipo está trabajando en tu caso."
                )
                
                # Notificar al técnico
                notify_technician_assignment(ticket, user_technician)
                
                count += 1
        
        self.message_user(
            request,
            f'✅ {count} ticket(s) asignado(s) exitosamente.',
            level='success'
        )
    action_assign_to_me.short_description = '✋ Asignar a mí'
    
    def action_mark_in_progress(self, request, queryset):
        """Marcar tickets como En progreso"""
        user_technician = TelegramUser.objects.filter(
            telegram_id=request.user.id
        ).first()
        
        count = 0
        for ticket in queryset:
            if ticket.status != 'closed':
                old_status = ticket.get_status_display()
                ticket.status = 'in_progress'
                ticket.save()
                
                # Registrar cambio
                TicketUpdate.objects.create(
                    ticket=ticket,
                    action='status_changed',
                    changed_by=user_technician,
                    old_value=old_status,
                    new_value='En progreso'
                )
                
                # Notificar al usuario
                notify_user_about_status_change(
                    ticket,
                    f"Tu ticket #{ticket.id} está siendo procesado. "
                    f"⏳ Nuestro equipo está trabajando en la solución."
                )
                
                count += 1
        
        self.message_user(
            request,
            f'⚙️ {count} ticket(s) marcado(s) como En progreso.',
            level='success'
        )
    action_mark_in_progress.short_description = '⚙️ Marcar como En progreso'
    
    def action_mark_resolved(self, request, queryset):
        """Marcar tickets como Resuelto"""
        user_technician = TelegramUser.objects.filter(
            telegram_id=request.user.id
        ).first()
        
        count = 0
        for ticket in queryset:
            if ticket.status != 'closed':
                old_status = ticket.get_status_display()
                ticket.status = 'closed'
                ticket.save()
                
                # Registrar cambio
                from django.utils import timezone
                duration = timezone.now() - ticket.created_at
                duration_hours = duration.total_seconds() / 3600
                
                TicketUpdate.objects.create(
                    ticket=ticket,
                    action='resolved',
                    changed_by=user_technician,
                    old_value=old_status,
                    new_value='Cerrado',
                    note=f'Resuelto por {user_technician.first_name}. Duración: {duration_hours:.1f}h'
                )
                
                # Notificar al usuario con resumen
                duration_str = f"{int(duration_hours)}h" if duration_hours >= 1 else f"{int(duration.total_seconds() / 60)}m"
                notify_user_about_status_change(
                    ticket,
                    f"✅ ¡Tu ticket #{ticket.id} ha sido RESUELTO!\n\n"
                    f"Categoría: {ticket.category}\n"
                    f"Tiempo de resolución: {duration_str}\n\n"
                    f"Si tienes más preguntas, usa /start para crear un nuevo ticket."
                )
                
                count += 1
        
        self.message_user(
            request,
            f'✅ {count} ticket(s) marcado(s) como Resuelto.',
            level='success'
        )
    action_mark_resolved.short_description = '✅ Marcar como Resuelto'
    
    # Permisos
    def has_add_permission(self, request):
        # Los tickets se crean automáticamente desde el bot
        return False
    
    def has_delete_permission(self, request, obj=None):
        # Los tickets no se borran (auditoría)
        return False