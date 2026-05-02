# ============================================================================
# API VIEWS - Endpoints para REST API
# ============================================================================

from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import timedelta

from ..models import TelegramUser, Conversation, Message, Ticket, TicketUpdate
from ..handlers import notify_user_about_status_change, notify_technician_assignment, send_rating_survey, notify_technician_rating_completed
from .serializers import (
    TelegramUserSerializer,
    UserProfileSerializer,
    MessageSerializer,
    TicketCreateSerializer,
    TicketListSerializer,
    TicketDetailSerializer,
    TicketUpdateSerializer,
    LoginSerializer,
)
from .permissions import IsOwnerOrReadOnly, IsStaffOrReadOnly, IsStaff
from .classify import classify_text, get_priority_user_friendly, get_category_user_friendly


# ============================================================================
# AUTH ENDPOINTS
# ============================================================================

class LoginView(APIView):
    """
    POST /api/auth/login/
    {
        "username": "diego",
        "password": "123456"
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = authenticate(
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password']
        )
        
        if user is None:
            return Response(
                {'error': 'Credenciales inválidas'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserProfileSerializer(user).data,
        })


class LogoutView(APIView):
    """
    POST /api/auth/logout/
    {
        "refresh": "token_aqui"
    }
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.data.get('refresh')
            if not refresh_token:
                return Response(
                    {'error': 'Refresh token requerido'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            token = RefreshToken(refresh_token)
            token.blacklist()
            
            return Response({'message': 'Logout exitoso'}, status=status.HTTP_200_OK)
        except TokenError:
            return Response(
                {'error': 'Token inválido o expirado'},
                status=status.HTTP_400_BAD_REQUEST
            )


# ============================================================================
# USER ENDPOINTS
# ============================================================================

class UserProfileView(APIView):
    """GET /api/user/profile/ - Info del usuario actual"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)


# ============================================================================
# TICKET VIEWSET (CRUD + Custom Actions)
# ============================================================================

class TicketViewSet(viewsets.ModelViewSet):
    """
    GET    /api/tickets/                 - Lista todos (filtrable)
    POST   /api/tickets/                 - Crear nuevo (usuarios)
    GET    /api/tickets/{id}/            - Ver detalles
    PATCH  /api/tickets/{id}/            - Actualizar (staff only)
    DELETE /api/tickets/{id}/            - NO PERMITIDO (preservar auditoria)
    """
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    filterset_fields = ['status', 'priority', 'category', 'assigned_to']
    search_fields = ['title', 'description', 'category', 'subcategory']
    ordering_fields = ['created_at', 'priority', 'status']
    ordering = ['-created_at']

    def _get_current_telegram_user(self):
        user = self.request.user
        telegram_user = TelegramUser.objects.filter(username=user.username).first()
        if telegram_user:
            return telegram_user
        return TelegramUser.objects.filter(telegram_id=user.id).first()
    
    def get_queryset(self):
        """Usuarios ven solo sus tickets, staff ve todos"""
        user = self.request.user
        
        if user.is_staff:
            return Ticket.objects.all().select_related('conversation', 'assigned_to')
        
        # Usuario regular: solo sus tickets
        telegram_user = self._get_current_telegram_user()
        if telegram_user:
            return Ticket.objects.filter(
                conversation__user=telegram_user
            ).select_related('conversation', 'assigned_to')
        return Ticket.objects.none()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return TicketCreateSerializer
        if self.action == 'retrieve':
            return TicketDetailSerializer
        return TicketListSerializer
    
    def perform_create(self, serializer):
        """
        Crea automáticamente una Conversation cuando se crea un Ticket vía API.
        Necesario porque Ticket.conversation es NOT NULL.
        """
        telegram_user = self._get_current_telegram_user()
        pending_survey_exists = Ticket.objects.filter(
            conversation__user=telegram_user,
            status__in=['closed', 'resolved'],
            rating__isnull=True,
        ).exists() if telegram_user else False

        if pending_survey_exists:
            raise ValidationError({
                'detail': 'Debes completar la encuesta del caso anterior antes de crear un nuevo ticket.'
            })

        if not telegram_user:
            telegram_user = TelegramUser.objects.create(
                telegram_id=self.request.user.id,
                username=self.request.user.username,
                first_name=self.request.user.first_name or 'User',
                last_name=self.request.user.last_name or '',
                is_technician=self.request.user.is_staff,
            )
        else:
            TelegramUser.objects.filter(pk=telegram_user.pk).update(
                username=self.request.user.username,
                first_name=self.request.user.first_name or telegram_user.first_name,
                last_name=self.request.user.last_name or telegram_user.last_name,
                is_technician=self.request.user.is_staff,
            )
            telegram_user.refresh_from_db()
        
        # Crear Conversation nueva
        conversation = Conversation.objects.create(
            user=telegram_user,
            status='open',
            flow_state='ticket_created',
        )
        
        # Guardar el Ticket con la Conversation
        serializer.save(conversation=conversation)

    def _send_rating_survey_if_needed(self, ticket):
        """
        Envía la encuesta una sola vez cuando un ticket entra en estado final.
        También marca la conversación como pendiente para evitar reenvíos.
        """
        if ticket.status not in ['resolved', 'closed']:
            return

        if hasattr(ticket, 'rating'):
            return

        conversation = ticket.conversation
        if conversation and conversation.status == 'pending':
            return

        if conversation and Message.objects.filter(
            conversation=conversation,
            sender='bot',
            text__icontains='califica la atención'
        ).exists():
            conversation.status = 'pending'
            conversation.save(update_fields=['status'])
            return

        Message.objects.create(
            conversation=conversation,
            sender='bot',
            text=f"✅ Tu ticket #{ticket.id} ha sido resuelto/cerrado. Por favor, califica la atención."
        )
        send_rating_survey(ticket)

        if conversation:
            conversation.status = 'pending'
            conversation.save(update_fields=['status'])

    def perform_update(self, serializer):
        """
        Cuando un técnico actualiza un ticket, se asigna automáticamente a sí mismo
        si no está ya asignado.
        """
        instance = self.get_object()
        old_status = instance.status
        instance = serializer.save()
        
        # Si el técnico actualiza el Estado → asignarse a sí mismo
        if self.request.user.is_staff:
            if not instance.assigned_to:
                instance.assigned_to = self.request.user
                instance.save()

        if instance.status in ['resolved', 'closed']:
            self._send_rating_survey_if_needed(instance)
    
    
    def list(self, request, *args, **kwargs):
        """GET /api/tickets/ con filtros"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Filtros adicionales
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        priority_filter = request.query_params.get('priority')
        if priority_filter:
            queryset = queryset.filter(priority=priority_filter)
        
        # Paginación
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, *args, **kwargs):
        """GET /api/tickets/{id}/ - Ver detalles completos"""
        instance = self.get_object()
        
        # Verificar permisos
        current_telegram_user = self._get_current_telegram_user()
        if not request.user.is_staff and (not current_telegram_user or instance.conversation.user_id != current_telegram_user.id):
            return Response(
                {'error': 'No tienes permiso para ver este ticket'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    def update(self, request, *args, **kwargs):
        """PATCH /api/tickets/{id}/ - Actualizar estado (técnico se asigna automáticamente)"""
        if not request.user.is_staff:
            return Response(
                {'error': 'Solo técnicos pueden actualizar tickets'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        instance = self.get_object()
        
        # Preparar datos para actualizar
        data = dict(request.data)
        
        # Si el técnico está tomando el caso (status → in_progress), asignárselo
        if data.get('status') == 'in_progress' and not instance.assigned_to:
            data['assigned_to'] = request.user.id
        
        # Usar el serializer para validar y guardar
        partial = kwargs.pop('partial', False)
        serializer = self.get_serializer(instance, data=data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def rating(self, request, pk=None):
        """
        POST /api/tickets/{pk}/rating/
        Crear o actualizar calificación del ticket
        { "stars": 1-5, "comment": "opcional" }
        """
        from ..models import TicketRating
        
        try:
            ticket = self.get_object()
        except Exception as err:
            return Response(
                {'error': f'Ticket no encontrado: {str(err)}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Validar que el usuario sea el dueño del ticket
        try:
            if not ticket.conversation or not ticket.conversation.user:
                return Response(
                    {'error': 'Ticket sin conversación asociada'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            current_telegram_user = self._get_current_telegram_user()
            if not current_telegram_user or ticket.conversation.user_id != current_telegram_user.id:
                return Response(
                    {'error': 'Solo puedes calificar tus propios tickets'},
                    status=status.HTTP_403_FORBIDDEN
                )
        except AttributeError as err:
            return Response(
                {'error': f'Error validando permisos: {str(err)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar que el ticket esté cerrado
        if ticket.status not in ['closed', 'resolved']:
            return Response(
                {'error': 'Solo puedes calificar tickets cerrados o resueltos'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar datos
        stars = request.data.get('stars')
        comment = request.data.get('comment', '')
        
        if not stars:
            return Response(
                {'error': 'Las estrellas son requeridas'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            stars = int(stars)
            if not (1 <= stars <= 5):
                raise ValueError
        except (ValueError, TypeError):
            return Response(
                {'error': 'Las estrellas deben ser un número entre 1 y 5'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Crear o actualizar rating
        try:
            existing_rating = TicketRating.objects.filter(ticket=ticket).first()
            # Usar get_or_create/update_or_create con defaults para evitar constraint errors
            rating, created = TicketRating.objects.update_or_create(
                ticket=ticket,
                defaults={
                    'stars': stars,
                    'comment': comment
                }
            )

            if not existing_rating or existing_rating.stars != stars or (existing_rating.comment or '') != comment:
                Message.objects.create(
                    conversation=ticket.conversation,
                    sender='bot',
                    text=f'El usuario calificó este caso con {stars} estrellas.'
                )
                # Notificar al técnico sobre la calificación
                notify_technician_rating_completed(ticket, stars, comment)

            ticket.conversation.status = 'closed'
            ticket.conversation.save(update_fields=['status'])
            
            return Response({
                'ok': True,
                'message': 'Calificación guardada exitosamente',
                'rating': {
                    'id': rating.id,
                    'stars': rating.stars,
                    'comment': rating.comment,
                    'created_at': rating.created_at.isoformat()
                }
            }, status=status.HTTP_200_OK)
        except Exception as err:
            import traceback
            traceback.print_exc()
            return Response(
                {'error': f'Error al guardar calificación: {str(err)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    

    def conversation(self, request, pk=None):
        """
        GET /api/tickets/{id}/conversation/ 
        Retorna la conversación Telegram completa del ticket (con todos los mensajes)
        Para técnicos - usada para ver el contexto del problema
        """
        ticket = self.get_object()
        conversation = ticket.conversation
        
        from .serializers import ConversationDetailSerializer
        serializer = ConversationDetailSerializer(conversation)
        return Response(serializer.data)
    
    def destroy(self, request, *args, **kwargs):
        """DELETE /api/tickets/{id}/ - NO PERMITIDO"""
        return Response(
            {'error': 'No puedes eliminar tickets (preservamos auditoría)'},
            status=status.HTTP_405_METHOD_NOT_ALLOWED
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_tickets(self, request):
        """GET /api/tickets/my_tickets/ - Mis tickets"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get', 'post'], permission_classes=[IsAuthenticated])
    def messages(self, request, pk=None):
        """
        GET  /api/tickets/{id}/messages/  - Obtener todos los mensajes del ticket
        POST /api/tickets/{id}/messages/  - Crear un nuevo mensaje en el ticket
        """
        ticket = self.get_object()
        
        # Verificar permisos: usuario solo ve sus propios tickets, staff ve todos
        current_telegram_user = self._get_current_telegram_user()
        if not request.user.is_staff and (not current_telegram_user or ticket.conversation.user_id != current_telegram_user.id):
            return Response(
                {'error': 'No tienes permiso para acceder a este ticket'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if request.method == 'GET':
            # Obtener todos los mensajes del ticket ordenados por timestamp
            messages = Message.objects.filter(
                conversation=ticket.conversation
            ).order_by('timestamp')
            serializer = MessageSerializer(messages, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            # BLOQUEO: No permitir enviar mensajes si el ticket está cerrado o resuelto
            if ticket.status in ['closed', 'resolved']:
                return Response(
                    {'error': 'Este ticket ya fue resuelto o cerrado. El chat quedó bloqueado.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Crear nuevo mensaje
            text = request.data.get('text', '').strip()
            if not text:
                return Response(
                    {'error': 'El mensaje no puede estar vacío'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Determinar que tipo de usuario es
            if request.user.is_staff:
                sender = 'technician'
                # Si es técnico, asegurarse de que está asignado al ticket
                # Primero, obtener o crear TelegramUser para el técnico
                telegram_tech, created = TelegramUser.objects.get_or_create(
                    telegram_id=request.user.id,
                    defaults={
                        'username': request.user.username,
                        'first_name': request.user.first_name or 'Técnico',
                        'last_name': request.user.last_name or '',
                        'is_technician': True,
                    }
                )
                
                if ticket.assigned_to != telegram_tech:
                    ticket.assigned_to = telegram_tech
                    ticket.status = 'in_progress'
                    ticket.save()
            else:
                sender = 'user'
            
            # Crear mensaje
            message = Message.objects.create(
                conversation=ticket.conversation,
                sender=sender,
                text=text
            )

            if sender == 'user' and ticket.status == 'open' and ticket.assigned_to is None:
                Message.objects.create(
                    conversation=ticket.conversation,
                    sender='bot',
                    text='Gracias por la información adicional. En breve uno de nuestros técnicos se pondrá en contacto contigo.'
                )
            
            serializer = MessageSerializer(message)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsStaff])
    def unassigned(self, request):
        """GET /api/tickets/unassigned/ - Tickets sin asignar (staff only)"""
        queryset = Ticket.objects.filter(
            status='open',
            assigned_to__isnull=True
        ).select_related('conversation').order_by('-created_at')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsStaff])
    def my_workload(self, request):
        """GET /api/tickets/my_workload/ - Mis tickets asignados (staff only)"""
        queryset = Ticket.objects.filter(
            assigned_to=request.user,
            status__in=['assigned', 'in_progress']
        ).select_related('conversation').order_by('-created_at')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


# ============================================================================
# STATS ENDPOINT (Dashboard)
# ============================================================================

class StatsView(APIView):
    """GET /api/stats/dashboard/ - Estadísticas para dashboard"""
    permission_classes = [IsAuthenticated, IsStaff]
    
    def get(self, request):
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        closed_tickets = Ticket.objects.filter(status='closed').count()
        urgent_tickets = Ticket.objects.filter(priority='urgent').count()
        
        # Tiempo promedio de resolución
        resolved = Ticket.objects.filter(status='closed')
        if resolved.exists():
            total_time = sum([
                (t.updated_at - t.created_at).total_seconds()
                for t in resolved
            ])
            avg_time = total_time / resolved.count()
            avg_hours = int(avg_time / 3600)
        else:
            avg_hours = 0
        
        # Tickets resueltos esta semana
        week_ago = timezone.now() - timedelta(days=7)
        resolved_this_week = Ticket.objects.filter(
            status='closed',
            updated_at__gte=week_ago
        ).count()
        
        return Response({
            'total_tickets': total_tickets,
            'open_tickets': open_tickets,
            'closed_tickets': closed_tickets,
            'urgent_tickets': urgent_tickets,
            'avg_resolution_hours': avg_hours,
            'resolved_this_week': resolved_this_week,
        })


# ============================================================================
# CLASSIFICATION ENDPOINT (IA Automática)
# ============================================================================

class ClassifyView(APIView):
    """
    POST /api/classify/
    Request: { "texto": "no puedo abrir stata, licencia vencida" }
    Response: {
        "categoria": "Licencias & Software",
        "categoria_display": "💻 Software",
        "subcategoria": "stata_error",
        "prioridad": "high",
        "prioridad_display": "📌 Importante - Hoy",
        "razon": "Detectado: stata, licencia stata",
        "confianza": 0.88
    }
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        texto = request.data.get('texto', '').strip()
        
        if not texto:
            return Response(
                {'error': 'El campo "texto" es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Clasificar usando el motor de IA
        resultado = classify_text(texto)
        
        # Enriquecer con display friendly
        resultado['categoria_display'] = get_category_user_friendly(resultado['categoria'])
        resultado['prioridad_display'] = get_priority_user_friendly(resultado['prioridad'])
        
        return Response(resultado, status=status.HTTP_200_OK)

