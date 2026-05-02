# 🧪 Guía Completa de Prueba - Telegram como Canal Interno

## Objetivo
Verificar que Telegram está funcionando correctamente como canal de comunicación interno entre:
- ✅ Usuarios crean tickets vía bot
- ✅ Sistema registra conversación + mensajes
- ✅ Técnicos ven chat completo en panel web
- ✅ Las respuestas del bot se registran en BD

---

## 📋 Test 1: Verificación de Base de Datos

**Sin necesidad de conectar a Telegram real**, verifica que la estructura está lista:

### Paso 1: Ejecutar script de datos de prueba

```powershell
cd C:\Users\diego\Desktop\techdesk
.\venv\Scripts\Activate.ps1
python test_telegram_flow.py
```

**Qué hace:**
- Crea un usuario Telegram ficticio
- Crea una Conversation
- Crea un Ticket vinculado a esa Conversation
- Añade mensajes (de usuario y bot)
- Verifica que todo esté conectado

**Salida esperada:**
```
✅ CREADO TelegramUser: @test_user (ID: 123456789)
✅ CREADA Conversation: 1
✅ CREADO Ticket: #1
✅ Mensaje de bot registrado: 1
   Conversaciones para @test_user: 1
✅ TEST COMPLETADO
```

### Paso 2: Verificar en Django Admin

```powershell
python manage.py runserver
```

Abre: http://localhost:8000/admin/

1. **Ve a bot > Conversations**
   - Deberías ver la conversation #1
   - Click → Verás que tiene 1 message

2. **Ve a bot > Tickets**
   - Deberías ver el ticket #1
   - Click → Verás que está vinculado a Conversation #1

3. **Ve a bot > Messages**
   - Deberías ver 1 mensaje de bot en la conversation #1

✅ **Si ves todo esto, la estructura DB está OK**

---

## 📱 Test 2: Prueba REAL con Telegram Bot

Este test requiere:
- ✅ Bot token en `.env`
- ✅ El bot debe estar en modo webhook (no polling)
- ✅ ngrok corriendo para local, o URL en producción

### Paso 1: Verificar webhook actual

```powershell
python verify_telegram_webhook.py
```

**Output:**
```
🔍 Verificando configuración actual del webhook...
✅ Webhook info:
   URL: https://abc123.ngrok.io/bot/webhook/  (o vacía si no está configurada)
   Pending updates: 0
```

### Paso 2: Configurar webhook (si está vacío)

**Si usas localmente con ngrok:**
```powershell
# Terminal 1: Arranca ngrok
ngrok http 8000

# Copia la URL (ej: https://abc123.ngrok.io)
```

**Luego ejecuta en Python shell:**
```python
python manage.py shell
>>> import requests
>>> BOT_TOKEN = "tu_token_aqui"
>>> webhook_url = "https://abc123.ngrok.io/bot/webhook/"
>>> 
>>> url = f"https://api.telegram.org/bot{BOT_TOKEN}/setWebhook"
>>> response = requests.post(url, json={"url": webhook_url})
>>> print(response.json())
# Debería decir: {'ok': True, 'result': True, ...}
```

### Paso 3: Probar con tu Bot en Telegram

1. Abre Telegram
2. Busca tu bot (ej: @techdesk_test_bot)
3. Envía `/start`
4. Espera respuesta del bot
5. Selecciona una categoría
6. Completa el wizard

### Paso 4: Verificar que registró en BD

```powershell
python manage.py shell
>>> from bot.models import TelegramUser, Conversation, Ticket
>>> 
>>> # Ver todos los usuarios de Telegram
>>> TelegramUser.objects.all()
<QuerySet [<TelegramUser: @tu_username>]>
>>>
>>> # Ver conversaciones
>>> Conversation.objects.all()
<QuerySet [<Conversation: Conversation object (1)>]>
>>>
>>> # Ver conversación con sus mensajes
>>> c = Conversation.objects.first()
>>> c.message_set.all()
<QuerySet [<Message: Message object (1)>, <Message: Message object (2)>, ...]>
>>>
>>> # Ver ticket creado
>>> Ticket.objects.latest('id')
<Ticket: Ticket object (1)>
```

---

## 🔗 Test 3: Verificar Integración Completa (Web + Telegram)

Una vez que tienes datos en BD:

### Paso 1: Login en Panel de Técnico

```
URL: http://localhost:3000 (o donde está el frontend)
Login: admin / password_actual
Rol: is_staff=True (para ver panel técnico)
```

### Paso 2: Ver Kanban Board

Deberías ver:
- Columna **"Abiertos"** con el ticket que creaste vía Telegram
- Click en el ticket → abre **TechnicianTicketView**

### Paso 3: Ver Chat Integrado

En TechnicianTicketView:
- Click en tab **"Chat Telegram"**
- Deberías ver todo el historial de mensajes con:
  - ✅ Mensajes del usuario (azul)
  - ✅ Respuestas del bot (verde)
  - ✅ Timestamps
  - ✅ Color-coded por tipo de sender

✅ **Si ves el chat, la integración está 100% funcional**

---

## ⚠️ Troubleshooting

### Problema: No recibo respuestas del bot en Telegram
**Solución:**
```powershell
# Verifica que el webhook está configurado
python verify_telegram_webhook.py

# Si la URL está vacía:
# 1. Asegúrate que ngrok está corriendo
# 2. Ejecuta el script para configurar webhook
# 3. Prueba enviando un mensaje al bot

# En Django logs deberías ver:
# "Webhook recibido: POST"
# "Update recibido: {...}"
```

### Problema: El ticket se crea pero no aparece Conversation
**Solución:**
```python
>>> from bot.models import Ticket
>>> t = Ticket.objects.latest('id')
>>> t.conversation  # Si es None, hay un error en perform_create()
>>> # Revisar bot/api/views.py línea ~157
```

### Problema: El chat no muestra mensajes en el panel
**Solución:**
```python
>>> from bot.models import Conversation
>>> c = Conversation.objects.latest('id')
>>> c.message_set.all()  # Si está vacío, los mensajes no se están registrando
>>> # Revisar bot/handlers.py handle_message()
```

---

## 📊 Checklist Final

- [ ] ✅ test_telegram_flow.py corre sin errores
- [ ] ✅ Django admin muestra Conversations con Messages
- [ ] ✅ Django admin muestra Tickets vinculados a Conversations
- [ ] ✅ Webhook está configurado (verify_telegram_webhook.py)
- [ ] ✅ Envías /start al bot → responde ✅
- [ ] ✅ Completas wizard → crea ticket ✅
- [ ] ✅ Panel técnico muestra ticket en Kanban ✅
- [ ] ✅ Panel técnico muestra chat completo en TechnicianTicketView ✅

---

## 🎯 Conclusión

Si todos los checkmarks están ✅, Telegram está funcionando como canal interno de comunicación.

El flujo es:
```
Usuario en Telegram   → /start
   ↓
Bot responde + crea Conversation
   ↓
Usuario sigue wizard para crear ticket
   ↓
Sistema crea Ticket + vincula Conversation
   ↓
Técnico ve en panel web:
   - Ticket en Kanban board
   - Conversación Telegram embebida
   - Puede responder y cambiar estado
```

**Próximo paso:** Implementar handlers para que los técnicos puedan responder desde el panel web 🚀
