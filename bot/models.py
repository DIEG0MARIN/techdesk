from django.db import models
from .constants import get_all_subcategories, get_location_choices, get_priority_choices

class TelegramUser(models.Model):
    telegram_id   = models.BigIntegerField(unique=True)
    username      = models.CharField(max_length=150, blank=True, null=True)
    first_name    = models.CharField(max_length=150, blank=True, null=True)
    last_name     = models.CharField(max_length=150, blank=True, null=True)
    is_technician = models.BooleanField(default=False)
    created_at    = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} (@{self.username})"

    class Meta:
        verbose_name = 'Usuario Telegram'
        verbose_name_plural = 'Usuarios Telegram'


class Conversation(models.Model):
    STATUS_CHOICES = [
        ('open',    'Abierto'),
        ('pending', 'Pendiente'),
        ('closed',  'Cerrado'),
        ('escalated','Escalado'),
    ]
    FLOW_STATE_CHOICES = [
        ('idle',                  'Inactivo'),
        ('awaiting_category',     'Esperando categoría'),
        ('awaiting_subcategory',  'Esperando subcategoría'),
        ('awaiting_location',     'Esperando ubicación'),
        ('awaiting_description',  'Esperando descripción'),
        ('awaiting_priority',     'Esperando prioridad'),
        ('ticket_created',        'Ticket creado'),
    ]
    user       = models.ForeignKey(TelegramUser, on_delete=models.CASCADE, related_name='conversations')
    status     = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    flow_state = models.CharField(max_length=30, choices=FLOW_STATE_CHOICES, default='idle')
    
    # Datos temporales del ticket en construcción
    temp_category    = models.CharField(max_length=100, blank=True, null=True)
    temp_subcategory = models.CharField(max_length=150, blank=True, null=True)
    temp_location    = models.CharField(max_length=150, blank=True, null=True)
    temp_title       = models.CharField(max_length=200, blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Conv #{self.id} — {self.user} [{self.status}]"

    class Meta:
        verbose_name = 'Conversación'
        verbose_name_plural = 'Conversaciones'


class Message(models.Model):
    SENDER_CHOICES = [
        ('user', 'Usuario'),
        ('bot',  'Bot'),
        ('technician', 'Técnico'),
    ]
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender       = models.CharField(max_length=10, choices=SENDER_CHOICES)
    text         = models.TextField()
    timestamp    = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.sender}] {self.text[:50]}"

    class Meta:
        verbose_name = 'Mensaje'
        verbose_name_plural = 'Mensajes'
        ordering = ['timestamp']


class Ticket(models.Model):
    PRIORITY_CHOICES = get_priority_choices()
    STATUS_CHOICES = [
        ('open',      'Abierto'),
        ('assigned',  'Asignado'),
        ('in_progress','En progreso'),
        ('resolved',  'Resuelto'),
        ('closed',    'Cerrado'),
    ]
    conversation  = models.OneToOneField(Conversation, on_delete=models.CASCADE, related_name='ticket')
    title         = models.CharField(max_length=200)
    description   = models.TextField()
    category      = models.CharField(max_length=100, blank=True)
    subcategory   = models.CharField(max_length=150, choices=get_all_subcategories(), blank=True)
    location      = models.CharField(max_length=150, choices=get_location_choices(), blank=True)
    priority      = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    assigned_to   = models.ForeignKey(TelegramUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tickets')
    resolution_notes = models.TextField(blank=True, default='', help_text='Notas de resolución del técnico')
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"#{self.id} — {self.title} [{self.priority}]"

    class Meta:
        verbose_name = 'Ticket'
        verbose_name_plural = 'Tickets'
        ordering = ['-created_at']


class TicketUpdate(models.Model):
    """
    Modelo para rastrear cambios en tickets.
    Cada vez que un técnico hace un cambio (estado, asignación, etc),
    se registra aquí para auditoría e historial.
    """
    ACTION_CHOICES = [
        ('assigned',      'Asignado a técnico'),
        ('status_changed', 'Estado cambiado'),
        ('priority_changed', 'Prioridad cambiada'),
        ('note_added',    'Nota agregada'),
        ('resolved',      'Resuelto'),
    ]
    
    ticket       = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='updates')
    action       = models.CharField(max_length=20, choices=ACTION_CHOICES)
    changed_by   = models.ForeignKey(TelegramUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='ticket_updates_made')
    old_value    = models.CharField(max_length=200, blank=True, null=True)
    new_value    = models.CharField(max_length=200, blank=True, null=True)
    note         = models.TextField(blank=True, null=True)
    created_at   = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Ticket #{self.ticket.id} - {self.get_action_display()}"

    class Meta:
        verbose_name = 'Cambio de Ticket'
        verbose_name_plural = 'Cambios de Tickets'
        ordering = ['-created_at']


class TicketRating(models.Model):
    """
    Modelo para guardar la calificación de satisfacción de usuarios
    después de que un ticket es resuelto.
    
    Solo se crea cuando el usuario califica después de que técnico cierra el caso.
    """
    STARS_CHOICES = [
        (1, '⭐ Muy insatisfecho'),
        (2, '⭐⭐ Insatisfecho'),
        (3, '⭐⭐⭐ Neutral'),
        (4, '⭐⭐⭐⭐ Satisfecho'),
        (5, '⭐⭐⭐⭐⭐ Muy satisfecho'),
    ]
    
    ticket     = models.OneToOneField(Ticket, on_delete=models.CASCADE, related_name='rating')
    stars      = models.IntegerField(choices=STARS_CHOICES)
    comment    = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Rating #{self.id} — Ticket #{self.ticket.id} — {self.stars}⭐"

    class Meta:
        verbose_name = 'Calificación de Ticket'
        verbose_name_plural = 'Calificaciones de Tickets'
        ordering = ['-created_at']
        unique_together = [['ticket']]  # Solo una calificación por ticket