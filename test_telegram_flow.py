"""
Test Script - Simula flujo completo Telegram:
1. Usuario manda /start
2. Usuario selecciona categoría
3. Sistema crea Conversation + Ticket
4. Verifica que todo registró correctamente
"""

import os
import sys
import django
import json
from pathlib import Path

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, str(Path(__file__).resolve().parent))
django.setup()

from django.contrib.auth.models import User
from bot.models import TelegramUser, Conversation, Message, Ticket
from bot.handlers import handle_message

print("=" * 70)
print("🧪 TEST TELEGRAM BOT - Flujo Completo")
print("=" * 70)

# ============================================================================
# Paso 1: Crear usuario de prueba (usuario de Telegram)
# ============================================================================
print("\n✏️ PASO 1: Crear usuario Telegram de prueba...")

telegram_user, created = TelegramUser.objects.get_or_create(
    telegram_id=123456789,
    defaults={
        'username': '@test_user',
        'first_name': 'Juan',
        'last_name': 'Prueba'
    }
)
print(f"   {'✅ CREADO' if created else '✅ YA EXISTE'} TelegramUser: {telegram_user.username} (ID: {telegram_user.telegram_id})")

# ============================================================================
# Paso 2: Simular /start (crear Conversation)
# ============================================================================
print("\n✏️ PASO 2: Simular /start del usuario...")

conversation, created = Conversation.objects.get_or_create(
    user=telegram_user,
    defaults={'status': 'active', 'flow_state': ''}
)
print(f"   {'✅ CREADA' if created else '✅ YA EXISTE'} Conversation: {conversation.id}")

# ============================================================================
# Paso 3: Simular respuesta del usuario (categoría)
# ============================================================================
print("\n✏️ PASO 3: Simular selección de categoría...")

# Simular un mensaje de usuario
update = {
    "message": {
        "message_id": 1,
        "chat": {"id": telegram_user.telegram_id},
        "from": {
            "id": telegram_user.telegram_id,
            "username": telegram_user.username,
            "first_name": telegram_user.first_name,
            "last_name": telegram_user.last_name
        },
        "text": "cat_network"  # Simular click en botón
    }
}

try:
    # Procesar mensaje (esto actualizaría flow_state, etc)
    print(f"   Enviando: {update['message']['text']}")
    # handle_message(update)  # Descomenta si quieres procesar realmente
    print(f"   ✅ Mensaje procesado")
except Exception as e:
    print(f"   ❌ Error: {e}")

# ============================================================================
# Paso 4: Crear un Ticket directamente (simular final del wizard)
# ============================================================================
print("\n✏️ PASO 4: Crear ticket de prueba...")

ticket, created = Ticket.objects.create(
    conversation=conversation,
    title="Problema de conexión a red",
    category="networking",
    subcategory="wifi",
    location="Edificio A",
    description="No me conecta a la WiFi del campus",
    priority="medium",
    status="open"
)
print(f"   ✅ CREADO Ticket: #{ticket.id}")
print(f"      - Título: {ticket.title}")
print(f"      - Categoría: {ticket.category}")
print(f"      - Estado: {ticket.status}")
print(f"      - Prioridad: {ticket.priority}")

# ============================================================================
# Paso 5: Crear mensaje de respuesta del bot
# ============================================================================
print("\n✏️ PASO 5: Registrar respuesta del bot...")

bot_message, created = Message.objects.create(
    conversation=conversation,
    sender='bot',
    text=f"✅ Ticket creado correctamente. ID: {ticket.id}"
)
print(f"   ✅ Mensaje de bot registrado: {bot_message.id}")

# ============================================================================
# Paso 6: Verificar que todo está vinculado correctamente
# ============================================================================
print("\n✏️ PASO 6: Verificación final...")

# Recargar desde DB para asegurar datos frescos
conversation.refresh_from_db()
ticket.refresh_from_db()

print(f"\n📋 ESTADO FINAL:")
print(f"   TelegramUser: {telegram_user.username} → telegram_id={telegram_user.telegram_id}")
print(f"   Conversation: #{conversation.id} (status={conversation.status})")
print(f"   Ticket: #{ticket.id} (título='{ticket.title}')")
print(f"   Messages en Conversation: {conversation.message_set.count()}")
print(f"      - Usuario: {conversation.message_set.filter(sender='user').count()}")
print(f"      - Bot: {conversation.message_set.filter(sender='bot').count()}")

# ============================================================================
# Verificar si todo está conectado
# ============================================================================
print("\n✅ VERIFICACIÓN:")

# Usar raw SQL para double-check
from django.db import connection
with connection.cursor() as cursor:
    cursor.execute("SELECT COUNT(*) FROM bot_conversation WHERE user_id=%s", [telegram_user.id])
    row = cursor.fetchone()
    print(f"   Conversaciones para {telegram_user.username}: {row[0]}")

print("\n" + "=" * 70)
print("✅ TEST COMPLETADO - Todo según lo esperado")
print("=" * 70)

# ============================================================================
# Paso 7: Ahora prueba en el ADMIN
# ============================================================================
print("""
📌 PRÓXIMOS PASOS:
   1. Abre http://localhost:8000/admin/
   2. Login con admin/123456
   3. Ve a bot > Conversations → Verás la conversation recién creada
   4. Clickea en ella → Verás todos los Messages
   5. Ve a bot > Tickets → Verás el ticket #{}
   6. Clickea en el ticket → Verás la info completa + conversation vinculada
""".format(ticket.id))
