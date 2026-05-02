"""
TechDesk Bot Handlers - Flujo conversacional completo
Maneja mensajes, callbacks y flujo de creación de tickets paso a paso
"""

import json
import requests
from django.conf import settings
from .models import TelegramUser, Conversation, Message, Ticket
from .constants import (
    CATEGORIES, LOCATIONS, PRIORITIES,
    get_subcategories, get_category_display_name
)

TELEGRAM_API = "https://api.telegram.org/bot"


# ============================================================================
# FUNCIONES AUXILIARES - ENVÍO DE MENSAJES
# ============================================================================

def send_message(chat_id, text, reply_markup=None):
    """Envía un mensaje de texto con botones opcionales"""
    url = f"{TELEGRAM_API}{settings.TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML"
    }
    if reply_markup:
        payload["reply_markup"] = json.dumps(reply_markup)
    response = requests.post(url, json=payload)
    return response.json()


def send_message_with_inline_buttons(chat_id, text, buttons):
    """
    Envía un mensaje con botones inline.
    
    buttons: lista de tuplas [(label, callback_data), ...]
    Ejemplo: [("Opción A", "opt_a"), ("Opción B", "opt_b")]
    """
    inline_keyboard = []
    # Agrupa los botones en filas de 2 como máximo
    for i in range(0, len(buttons), 2):
        row = [{"text": buttons[i][0], "callback_data": buttons[i][1]}]
        if i + 1 < len(buttons):
            row.append({"text": buttons[i + 1][0], "callback_data": buttons[i + 1][1]})
        inline_keyboard.append(row)
    
    reply_markup = {"inline_keyboard": inline_keyboard}
    send_message(chat_id, text, reply_markup=reply_markup)


# ============================================================================
# NOTIFICACIONES AUTOMÁTICAS — Cuando técnico actualiza ticket
# ============================================================================

def notify_user_about_status_change(ticket, message_text):
    """
    Notifica al usuario cuando su ticket cambia de estado.
    Se llama automáticamente cuando un técnico actúa en el admin.
    
    Args:
        ticket: Objeto Ticket
        message_text: Mensaje personalizado a enviar
    """
    try:
        user = ticket.conversation.user
        chat_id = user.telegram_id
        
        send_message(
            chat_id,
            f"📌 <b>Actualización de tu Ticket #{ticket.id}</b>\n\n"
            f"{message_text}\n\n"
            f"<i>Categoría: {ticket.category}</i>"
        )
    except Exception as e:
        print(f"❌ Error notificando a usuario: {e}")


def notify_technician_assignment(ticket, technician):
    """
    Notifica a un técnico cuando se le asigna un ticket.
    
    Args:
        ticket: Objeto Ticket
        technician: Objeto TelegramUser (técnico)
    """
    try:
        chat_id = technician.telegram_id
        user = ticket.conversation.user
        
        send_message(
            chat_id,
            f"🔔 <b>Nuevo Ticket Asignado</b>\n\n"
            f"<b>#{ticket.id}</b> - {ticket.title}\n\n"
            f"<b>Solicitante:</b> {user.first_name} {user.last_name}\n"
            f"<b>Categoría:</b> {ticket.category}\n"
            f"<b>Prioridad:</b> {ticket.get_priority_display()}\n"
            f"<b>Ubicación:</b> {ticket.location}\n\n"
            f"<b>Descripción:</b>\n{ticket.description}\n\n"
            f"Gestiona este ticket en el panel web: "
            f"http://127.0.0.1:8000/admin/bot/ticket/{ticket.id}/change/"
        )
    except Exception as e:
        print(f"❌ Error notificando a técnico: {e}")


def send_rating_survey(ticket):
    """
    Envía encuesta de satisfacción al usuario cuando el ticket es marcado como resuelto.
    
    Args:
        ticket: Objeto Ticket
    """
    try:
        user = ticket.conversation.user
        chat_id = user.telegram_id
        
        # Crear botones de calificación
        buttons = [
            ("⭐", f"rate_{ticket.id}_1"),
            ("⭐⭐", f"rate_{ticket.id}_2"),
            ("⭐⭐⭐", f"rate_{ticket.id}_3"),
            ("⭐⭐⭐⭐", f"rate_{ticket.id}_4"),
            ("⭐⭐⭐⭐⭐", f"rate_{ticket.id}_5"),
        ]
        
        text = (
            f"✅ <b>Tu ticket #{ticket.id} ha sido marcado como resuelto</b>\n\n"
            f"Por favor, ayúdanos a mejorar nuestro servicio calificando tu experiencia:\n\n"
            f"<i>Una vez que califiques, el técnico cerrará el caso.</i>"
        )
        
        send_message_with_inline_buttons(chat_id, text, buttons)
    except Exception as e:
        print(f"❌ Error enviando encuesta: {e}")


def notify_technician_rating_completed(ticket, rating_stars, comment):
    """
    Notifica al técnico cuando el usuario completa la encuesta.
    
    Args:
        ticket: Objeto Ticket
        rating_stars: Número de estrellas (1-5)
        comment: Comentario del usuario (opcional)
    """
    try:
        if not ticket.assigned_to:
            print(f"⚠️ Ticket #{ticket.id} no tiene técnico asignado")
            return
            
        chat_id = ticket.assigned_to.telegram_id
        user = ticket.conversation.user
        
        stars_text = "⭐" * rating_stars
        comment_text = f"\n\n<b>Comentario:</b>\n{comment}" if comment else ""
        
        send_message(
            chat_id,
            f"📊 <b>El usuario completó la encuesta</b>\n\n"
            f"<b>Ticket #{ticket.id}</b> - {ticket.title}\n"
            f"<b>Usuario:</b> {user.first_name} {user.last_name}\n\n"
            f"<b>Calificación:</b> {stars_text} ({rating_stars}/5)\n"
            f"{comment_text}\n\n"
            f"🔒 <b>Ahora puedes cerrar el caso.</b>\n"
            f"<i>Una vez cerrado, el chat quedará bloqueado.</i>"
        )
    except Exception as e:
        print(f"❌ Error notificando a técnico sobre calificación: {e}")


# Eliminar línea duplicada


# ============================================================================
# FUNCIONES AUXILIARES - USUARIO Y CONVERSACIÓN
# ============================================================================

def get_or_create_user(tg_user):
    """Obtiene o crea un usuario de Telegram"""
    user, created = TelegramUser.objects.get_or_create(
        telegram_id=tg_user["id"],
        defaults={
            "username": tg_user.get("username", ""),
            "first_name": tg_user.get("first_name", ""),
            "last_name": tg_user.get("last_name", ""),
        }
    )
    return user, created


def get_or_create_conversation(user):
    """Obtiene o crea una conversación abierta para el usuario"""
    conv, created = Conversation.objects.get_or_create(
        user=user,
        status="open",
        defaults={"flow_state": "idle"}
    )
    return conv, created


def save_message(conversation, sender, text):
    """Guarda un mensaje en la BD"""
    Message.objects.create(
        conversation=conversation,
        sender=sender,
        text=text
    )


# ============================================================================
# FLUJO PRINCIPAL - MENÚ DE INICIO (/start)
# ============================================================================

def handle_start(chat_id, user):
    """Muestra el menú principal del bot"""
    menu = {
        "inline_keyboard": [
            [{"text": "📝 Reportar un problema", "callback_data": "action_report"}],
            [{"text": "📋 Ver mis tickets", "callback_data": "action_view_tickets"}],
            [{"text": "👨‍💼 Hablar con un técnico", "callback_data": "action_technician"}],
        ]
    }
    text = (
        f"Hola <b>{user.first_name}</b> 👋\n\n"
        f"Bienvenido a <b>TechDesk</b> - Sistema de soporte TI\n\n"
        f"¿En qué puedo ayudarte hoy?"
    )
    send_message(chat_id, text, reply_markup=menu)


# ============================================================================
# FLUJO DE REPORTE - PASO 1: SELECCIONE CATEGORÍA
# ============================================================================

def start_report_flow(chat_id, user, conversation):
    """Inicia el flujo de creación de ticket: paso 1 - categoría"""
    conversation.flow_state = "awaiting_category"
    conversation.save()
    
    save_message(conversation, "bot", "Iniciando reporte de problema - Paso 1: Categoría")
    
    text = (
        "<b>Paso 1/5: ¿En qué área es tu problema?</b>\n\n"
        "Selecciona una categoría:"
    )
    
    # Crea lista de botones con las categorías
    buttons = [(cat_data["display_name"], f"cat_{cat_key}") 
               for cat_key, cat_data in CATEGORIES.items()]
    
    send_message_with_inline_buttons(chat_id, text, buttons)


# ============================================================================
# FLUJO DE REPORTE - PASO 2: SELECCIONE SUBCATEGORÍA
# ============================================================================

def handle_category_selection(chat_id, user, conversation, category_key):
    """Maneja la selección de categoría y pregunta por subcategoría"""
    
    # Valida que la categoría exista
    if category_key not in CATEGORIES:
        send_message(chat_id, "❌ Categoría no válida. Por favor intenta de nuevo.")
        return
    
    # Guarda la categoría temporalmente
    conversation.temp_category = category_key
    conversation.flow_state = "awaiting_subcategory"
    conversation.save()
    
    category_name = get_category_display_name(category_key)
    save_message(conversation, "bot", f"Categoría seleccionada: {category_name}")
    
    # Obtiene las subcategorías
    subcategories = get_subcategories(category_key)
    
    text = (
        f"<b>Paso 2/5: Subcategoría</b>\n\n"
        f"Has seleccionado: <b>{category_name}</b>\n\n"
        f"Ahora selecciona el tipo específico de problema:"
    )
    
    # Crea botones con subcategorías
    buttons = [(subcat, f"subcat_{i}_{subcat}") for i, subcat in enumerate(subcategories)]
    
    send_message_with_inline_buttons(chat_id, text, buttons)


# ============================================================================
# FLUJO DE REPORTE - PASO 3: SELECCIONE UBICACIÓN
# ============================================================================

def handle_subcategory_selection(chat_id, user, conversation, subcategory):
    """Maneja la selección de subcategoría y pregunta por ubicación"""
    
    # Guarda la subcategoría
    conversation.temp_subcategory = subcategory
    conversation.flow_state = "awaiting_location"
    conversation.save()
    
    save_message(conversation, "bot", f"Subcategoría seleccionada: {subcategory}")
    
    text = (
        "<b>Paso 3/5: Ubicación / Sede</b>\n\n"
        "¿En qué edificio o sede se presenta el problema?"
    )
    
    # Crea botones con ubicaciones
    buttons = [(loc, f"loc_{i}_{loc}") for i, loc in enumerate(LOCATIONS)]
    
    send_message_with_inline_buttons(chat_id, text, buttons)


# ============================================================================
# FLUJO DE REPORTE - PASO 4: DESCRIPCIÓN DEL PROBLEMA
# ============================================================================

def handle_location_selection(chat_id, user, conversation, location):
    """Maneja la selección de ubicación y pide descripción"""
    
    # Valida que la ubicación exista
    if location not in LOCATIONS:
        send_message(chat_id, "❌ Ubicación no válida. Por favor intenta de nuevo.")
        return
    
    # Guarda la ubicación
    conversation.temp_location = location
    conversation.flow_state = "awaiting_description"
    conversation.save()
    
    save_message(conversation, "bot", f"Ubicación: {location}")
    
    text = (
        "<b>Paso 4/5: Descripción del problema</b>\n\n"
        "Por favor describe con detalle qué problema tienes:\n\n"
        "<i>Ejemplo: Mi computadora no enciende desde esta mañana, "
        "intenté reiniciar pero sigue sin funcionar</i>"
    )
    
    send_message(chat_id, text)


# ============================================================================
# FLUJO DE REPORTE - PASO 5: PRIORIDAD
# ============================================================================

def handle_priority_selection(chat_id, user, conversation, priority_key):
    """Maneja la selección de prioridad y crea el ticket"""
    
    # Valida prioridad
    priority_dict = {p[0]: p[1] for p in PRIORITIES}
    if priority_key not in priority_dict:
        send_message(chat_id, "❌ Prioridad no válida. Por favor intenta de nuevo.")
        return
    
    # Obtiene los datos del ticket construidos paso a paso
    category = conversation.temp_category
    subcategory = conversation.temp_subcategory
    location = conversation.temp_location
    description = conversation.temp_title  # La descripción se guarda en temp_title
    
    # Crea el objeto Ticket
    ticket = Ticket.objects.create(
        conversation=conversation,
        title=f"{get_category_display_name(category)} - {subcategory}",
        description=description,
        category=category,
        subcategory=subcategory,
        location=location,
        priority=priority_key,
        status="open",
    )
    
    # Actualiza la conversación
    conversation.flow_state = "ticket_created"
    conversation.status = "pending"
    conversation.temp_category = None
    conversation.temp_subcategory = None
    conversation.temp_location = None
    conversation.temp_title = None
    conversation.save()
    
    save_message(conversation, "bot", f"Ticket #{ticket.id} creado con prioridad {priority_dict[priority_key]}")
    
    # Envía confirmación al usuario
    text = (
        f"✅ <b>¡Ticket creado exitosamente!</b>\n\n"
        f"<b>Número de caso:</b> #{ticket.id}\n"
        f"<b>Categoría:</b> {get_category_display_name(category)}\n"
        f"<b>Subcategoría:</b> {subcategory}\n"
        f"<b>Ubicación:</b> {location}\n"
        f"<b>Prioridad:</b> {priority_dict[priority_key]}\n\n"
        f"Un técnico revisará tu caso pronto. "
        f"Te notificaremos cuando sea asignado."
    )
    
    send_message(chat_id, text)


def handle_rating_selection(chat_id, user, ticket_id, stars):
    """
    Maneja la selección de calificación por el usuario desde Telegram.
    
    Args:
        chat_id: ID del chat de Telegram
        user: Objeto TelegramUser
        ticket_id: ID del ticket a calificar
        stars: Número de estrellas (1-5)
    """
    try:
        from .models import TicketRating
        
        # Obtener el ticket
        ticket = Ticket.objects.filter(id=ticket_id, conversation__user=user).first()
        if not ticket:
            send_message(chat_id, "❌ No encontramos ese ticket o no tienes permiso para calificarlo.")
            return
        
        # Verificar que el ticket esté resuelto o cerrado
        if ticket.status not in ['resolved', 'closed']:
            send_message(chat_id, "⚠️ Este ticket aún no ha sido resuelto.")
            return
        
        # Guardar o actualizar calificación
        rating, created = TicketRating.objects.update_or_create(
            ticket=ticket,
            defaults={'stars': stars}
        )
        
        # Guardar mensaje en la conversación
        Message.objects.create(
            conversation=ticket.conversation,
            sender='user',
            text=f'Calificó el servicio con {stars} estrellas'
        )
        
        # Notificar al técnico
        notify_technician_rating_completed(ticket, stars, '')
        
        # Agradecer al usuario
        stars_text = "⭐" * stars
        send_message(
            chat_id,
            f"✅ <b>¡Gracias por tu calificación!</b>\n\n"
            f"Has calificado este caso con: {stars_text} ({stars}/5)\n\n"
            f"Tu retroalimentación nos ayuda a mejorar nuestro servicio.\n\n"
            f"<i>El técnico cerrará el caso próximamente.</i>"
        )
        
        # Preguntar si desea agregar un comentario
        send_message(
            chat_id,
            "¿Deseas agregar un comentario sobre tu experiencia? (Envía tu comentario o escribe 'no' para omitir)"
        )
        
        # Guardar en el estado de conversación que estamos esperando comentario
        ticket.conversation.flow_state = 'awaiting_rating_comment'
        ticket.conversation.save()
        
    except Exception as e:
        print(f"❌ Error manejando calificación: {e}")
        send_message(chat_id, "❌ Hubo un error al guardar tu calificación. Intenta de nuevo.")


# ============================================================================
# MANEJO DE LLAMADAS A FUNCIONES - ENTRADA/CALLBACK
# ============================================================================

def handle_message(update):
    """Maneja mensajes de texto del usuario"""
    message = update.get("message", {})
    chat_id = message["chat"]["id"]
    text = message.get("text", "").strip()
    tg_user = message["from"]
    
    # Obtiene o crea usuario y conversación
    user, _ = get_or_create_user(tg_user)
    conversation, _ = get_or_create_conversation(user)
    
    # Guarda el mensaje
    save_message(conversation, "user", text)
    
    # Manejo de comandos especiales
    if text == "/start":
        handle_start(chat_id, user)
        return
    
    # Manejo según el estado actual del flujo
    if conversation.flow_state == "awaiting_description":
        # El usuario está dando la descripción del problema
        conversation.temp_title = text
        conversation.flow_state = "awaiting_priority"
        conversation.save()
        
        # Pide prioridad
        text_priority = (
            "<b>Paso 5/5: Prioridad del problema</b>\n\n"
            "¿Cuál es la urgencia de tu caso?"
        )
        
        buttons = [(p[1], f"priority_{p[0]}") for p in PRIORITIES]
        send_message_with_inline_buttons(chat_id, text_priority, buttons)
    
    elif conversation.flow_state == "awaiting_rating_comment":
        # El usuario está dando un comentario después de calificar
        if text.lower() in ['no', 'no gracias', 'ninguno', 'omitir']:
            send_message(chat_id, "✅ Gracias por tu tiempo. ¡Que tengas un excelente día!")
            conversation.flow_state = "idle"
            conversation.save()
        else:
            # Guardar comentario en la calificación existente
            try:
                from .models import TicketRating
                ticket = conversation.ticket
                rating = TicketRating.objects.filter(ticket=ticket).first()
                if rating:
                    rating.comment = text
                    rating.save()
                    
                    # Notificar al técnico con el comentario actualizado
                    notify_technician_rating_completed(ticket, rating.stars, text)
                    
                    send_message(
                        chat_id,
                        "✅ <b>Comentario guardado</b>\n\n"
                        "Gracias por tu retroalimentación detallada. ¡Que tengas un excelente día!"
                    )
                else:
                    send_message(chat_id, "❌ No pudimos guardar tu comentario. Intenta de nuevo.")
            except Exception as e:
                print(f"❌ Error guardando comentario: {e}")
                send_message(chat_id, "❌ Hubo un error al guardar tu comentario.")
            
            conversation.flow_state = "idle"
            conversation.save()
    
    elif conversation.flow_state == "awaiting_priority":
        # Este mensaje después de prioridad se ignora (espera callback)
        pass
    
    else:
        # En otros estados, la conversación puede estar idle
        if conversation.flow_state == "idle":
            reply = (
                "He recibido tu mensaje. 📝\n\n"
                "¿Deseas reportar un problema? Usa /start para acceder al menú."
            )
            send_message(chat_id, reply)


def handle_callback(update):
    """Maneja clics en botones inline (callback_query)"""
    callback = update.get("callback_query", {})
    callback_id = callback.get("id", "")
    chat_id = callback["message"]["chat"]["id"]
    data = callback.get("data", "").strip()
    tg_user = callback["from"]
    
    # Obtiene usuario y conversación
    user, _ = get_or_create_user(tg_user)
    conversation, _ = get_or_create_conversation(user)
    
    # Confirm del callback (desaparece el "reloj de espera")
    try:
        requests.post(
            f"{TELEGRAM_API}{settings.TELEGRAM_BOT_TOKEN}/answerCallbackQuery",
            json={"callback_query_id": callback_id}
        )
    except:
        pass
    
    # ========== MENÚ PRINCIPAL ==========
    if data == "action_report":
        start_report_flow(chat_id, user, conversation)
    
    elif data == "action_view_tickets":
        # Ver tickets del usuario (implementar después)
        send_message(chat_id, "📋 Ver mis tickets - Próximamente disponible")
    
    elif data == "action_technician":
        # Hablar con técnico (implementar después)
        send_message(chat_id, "👨‍💼 Hablar con técnico - Próximamente disponible")
    
    # ========== FLUJO REPORTE - CATEGORÍA ==========
    elif data.startswith("cat_"):
        category_key = data.replace("cat_", "")
        handle_category_selection(chat_id, user, conversation, category_key)
    
    # ========== FLUJO REPORTE - SUBCATEGORÍA ==========
    elif data.startswith("subcat_"):
        # Formato: subcat_0_Nombre Subcategoría
        parts = data.split("_", 2)
        if len(parts) >= 3:
            subcategory = parts[2]
            handle_subcategory_selection(chat_id, user, conversation, subcategory)
    
    # ========== FLUJO REPORTE - UBICACIÓN ==========
    elif data.startswith("loc_"):
        # Formato: loc_0_Edificio SAPD
        parts = data.split("_", 2)
        if len(parts) >= 3:
            location = parts[2]
            handle_location_selection(chat_id, user, conversation, location)
    
    # ========== FLUJO REPORTE - PRIORIDAD ==========
    elif data.startswith("priority_"):
        priority_key = data.replace("priority_", "")
        handle_priority_selection(chat_id, user, conversation, priority_key)
    
    # ========== ENCUESTA DE CALIFICACIÓN ==========
    elif data.startswith("rate_"):
        # Formato: rate_{ticket_id}_{stars}
        parts = data.split("_")
        if len(parts) >= 3:
            ticket_id = int(parts[1])
            stars = int(parts[2])
            handle_rating_selection(chat_id, user, ticket_id, stars)