# 📝 Guía de Prueba - Portal Usuario con IA

## ✅ Implementación Completada

Backend:
- ✅ `bot/api/classify.py` - Motor de clasificación por palabras clave
- ✅ `/api/classify/` endpoint - Clasifica texto automáticamente
- ✅ `get_category_user_friendly()` - Convierte categorías a lenguaje simple

Frontend:
- ✅ `ChatPortal.jsx` - Chat principal (estilo WhatsApp)
- ✅ `MessageBubble.jsx` - Burbujas de mensaje
- ✅ `ClassificationCard.jsx` - Tarjeta de clasificación IA
- ✅ `ConfirmTicket.jsx` - Confirmación de ticket creado
- ✅ `ChatPortal.css` - Estilos completos (responsive)
- ✅ App.jsx actualizado - ChatPortal es interfaz principal para usuarios

---

## 🧪 Pruebas a Realizar

### Test 1: Verificar que el endpoint de clasificación existe

```powershell
cd C:\Users\diego\Desktop\techdesk
python manage.py runserver
```

En otra terminal:
```powershell
curl -X POST "http://localhost:8000/api/classify/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"texto":"no puedo abrir stata, licencia vencida y tengo clase en 2 horas"}'
```

**Respuesta esperada:**
```json
{
  "categoria": "Licencias & Software",
  "categoria_display": "💻 Software",
  "subcategoria": "stata_error",
  "prioridad": "high",
  "prioridad_display": "📌 Importante - Hoy",
  "razon": "Detectado: stata, licencia stata",
  "confianza": 0.88
}
```

---

### Test 2: Probar el flujo completo en el navegador

**1. Asegúrate que React está corriendo:**
```powershell
cd C:\Users\Diego\Desktop\techdesk\frontend
npm run dev
```

**2. Abre el navegador:**
```
http://localhost:5173
```

**3. Login como usuario normal:**
- Usuario: `diego` (sin is_staff)
- O crea un nuevo usuario en Django admin que NO sea staff

**4. Deberías ver:**
- ✅ ChatPortal completo (no Dashboard)
- ✅ Saludo del bot: "Hola [nombre], cuéntame qué problema tienes..."
- ✅ Campo de input vacío, listo para escribir

**5. Escribe un problema:**

Ejemplo 1:
```
No puedo acceder a mi correo, dice error 401
```

Esperado:
- ✅ El bot muestra "Analicé tu mensaje..."
- ✅ Aparece tarjeta con clasificación:
  - Tipo de problema: 🔐 Acceso a cuenta
  - Específicamente: no_puedo_entrar
  - Atención: 📋 Normal - Próximos días
  - Barra de confianza

Ejemplo 2:
```
El stata no abre, licencia vencida, tengo clase en 1 hora
```

Esperado:
- ✅ Tipo de problema: 💻 Software
- ✅ Específicamente: stata_error
- ✅ Atención: 📌 Importante - Hoy (color rojo/naranja)
- ✅ Confianza alta (0.88+)

Ejemplo 3:
```
No me conecta al wifi
```

Esperado:
- ✅ Tipo de problema: 🌐 Conexión
- ✅ Atención: 📌 Importante - Hoy (wifi es automáticamente high priority)

---

### Test 3: Confirmar clasificación

**1. Cuando veas la tarjeta de clasificación:**
- ✅ Botón "✅ Sí, crear ticket" - Crea el ticket
- ✅ Botón "✏️ Corregir" - Vuelve a preguntar

**2. Click en "Sí, crear ticket":**
- ✅ Se crea un Ticket en Django
- ✅ Aparece screen de confirmación
  - "¡Ticket creado!" con número #XXX
  - "Recibirás actualizaciones en Telegram"
  - Botón "➕ Crear otro ticket" para empezar de nuevo

**3. Verifica en Django admin:**
```
http://localhost:8000/admin/
→ bot > Tickets
```
Deberías ver tu ticket con:
- Status: open
- Category: La que el bot clasificó
- Priority: La que el bot asignó
- Conversation vinculada #XXX

---

### Test 4: Palabras clave para verificar clasificación correcta

Prueba estos textos para asegurar que el motor de IA funciona:

| Texto | Categoría Esperada | Prioridad |
|-------|-------------------|-----------|
| "no abro stata" | Licencias & Software | high |
| "olvide mi password" | Acceso & Autenticación | medium |
| "no funciona el wifi, tengo clase en media hora" | Red & Internet | critical |
| "computadora muy lenta" | Hardware | high |
| "problema con outlook" | Correo & Comunicación | high |
| "archivo dañado, no abre" | Almacenamiento & Archivos | medium |

---

## 🎯 Criterio de Éxito

Usuario regular debería poder crear ticket en **menos de 60 segundos**:

1. ⏱️ 0s - Login
2. ⏱️ 5s - Lee saludo del bot
3. ⏱️ 15s - Escribe su problema (1-2 frases)
4. ⏱️ 20s - Click enviar
5. ⏱️ 23s - Lee clasificación propuesta
6. ⏱️ 25s - Click "Sí, crear ticket"
7. ⏱️ 28s - ✅ Ticket creado, ve confirmación

**Total: ~28 segundos** ✅

---

## 🔍 Debugging

Si algo no funciona:

### Error: "No se encuentra /api/classify/"
**Solución:**
```powershell
# Verifica que ClassifyView está importado en urls.py
python manage.py shell
>>> from bot.api.urls import urlpatterns
>>> [str(p.pattern) for p in urlpatterns]
# Deberías ver 'classify/' en la lista
```

### Error: clasificación devuelve confianza 0.3 siempre
**Solución:**
- Revisa que las palabras clave en `classify.py` coincidan con el texto
- Ejemplo: "stata" debe estar en CLASSIFICATION_RULES['Licencias & Software']['stata_error']['keywords']

### ChatPortal no aparece, sigo viendo Dashboard
**Solución:**
```powershell
# Verifica que el usuario NO es staff
python manage.py shell
>>> from django.contrib.auth.models import User
>>> u = User.objects.get(username='diego')
>>> u.is_staff  # Debe ser False
>>> u.is_staff = False
>>> u.save()

# Luego recarga el navegador (limpia localStorage si es necesario)
```

### No puedo escribir en el chat
**Solución:**
- Verifica que estás en stage 'waiting_description'
- Verifica que isLoading es False
- Abre DevTools (F12) → Console para ver errores

---

## 📱 Responsive Check

Abre DevTools (F12 → Toggle device toolbar) y prueba en:

- ✅ iPhone 12
- ✅ iPad
- ✅ Android
- ✅ Desktop

ChatPortal debe ocupar 100% del ancho y ser completamente usable en móvil.

---

## 🚀 Próximos Pasos

Una vez validado el flujo:

1. **Fase 5 - IA Real:**
   - Reemplazar `classify.py` con llamadas a Claude/OpenAI
   - Mantener fallback a palabras clave si API falla

2. **Notificaciones:**
   - Agregación de notificación en Telegram cuando ticket se crea
   - Mensajes en tiempo real cuando técnico responde

3. **Mejoras UX:**
   - Historial de tickets en ChatPortal
   - Soporte para adjuntos (fotos/screenshots)
   - Chatbot con más respuestas contextuales

---

## ✅ Checklist Final

- [ ] ✅ Backend running: `python manage.py runserver`
- [ ] ✅ Frontend running: `npm run dev`
- [ ] ✅ Endpoint `/api/classify/` responde
- [ ] ✅ ChatPortal visible después de login de usuario normal
- [ ] ✅ Puedo escribir un mensaje
- [ ] ✅ Bot clasifica automáticamente
- [ ] ✅ Tarjeta de clasificación mostrada
- [ ] ✅ Puedo confirmar y crear ticket
- [ ] ✅ Ticket aparece en Django admin
- [ ] ✅ Botón "Crear otro" funciona

**Si todos los checkmarks están ✅, el portal está 100% funcional** 🎉
