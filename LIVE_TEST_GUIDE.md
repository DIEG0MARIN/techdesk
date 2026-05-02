# 🎮 TESTING EN VIVO - Chat Portal IA

## ✅ Servidores Corriendo

```
Backend: http://localhost:8000
Frontend: http://localhost:5174
Admin: http://localhost:8000/admin
```

---

## 📋 PASO A PASO

### 🔐 PASO 1: Login Como Usuario Normal

**URL**: http://localhost:5174

**Credenciales** (elige una):

Opción A - Usuario existente:
```
Username: diego
Password: 123456
```

Opción B - Crea un nuevo usuario en admin (sigue abajo)

Si es tu primera vez:
```
1. Abre http://localhost:8000/admin
2. Login: admin / password_actual
3. Ve a Authentication and Authorization > Users
4. Click "Add User"
5. Username: testuser1
6. Password: 123456
7. IMPORTANTE: Deja is_staff DESMARCADO (sin ✓)
8. Save
9. Luego login en frontend con testuser1 / 123456
```

---

### 🎯 PASO 2: Verificar ChatPortal

**Esperado después de login:**

```
✅ Ver: "💬 TechDesk Support" en header
✅ Ver: Punto verde "En línea"
✅ Ver: Saludo del bot "Hola [nombre], cuéntame qué problema tienes..."
✅ Ver: Campo de input vacío listo para escribir
❌ NO ver: Dashboard con estadísticas
❌ NO ver: Botón "Crear Ticket"
❌ NO ver: Navigation bar
```

Si ves todo ✅, el portal está funcionando correctamente.

**Si ves Dashboard**: Significa que el usuario es staff. Ve a admin y desmarca is_staff.

---

### 💬 PASO 3: Enviar Mensaje y Recibir Clasificación IA

**Escribe uno de estos en el chat:**

```
Opción 1 (Urgente):
"No puedo abrir Stata, vencí la licencia y tengo clase en 2 horas"

Opción 2 (Media):
"Olvide mi contraseña"

Opción 3 (Urgencia detectada):
"No me conecta al wifi, tengo reunión en 30 minutos"
```

**Qué esperar (5-10 segundos):**

```
1. Tu mensaje aparece en burbuja azul
2. Aparece "Analizando tu mensaje..." con spinner
3. Bot responde: "Analicé tu mensaje... ✅"
4. Aparece TARJETA con:
   
   ✅ ¿Es esto correcto?
   
   Tipo de problema: 💻 Software
   Específicamente: stata_error
   Atención: 📌 Importante - Hoy
   
   [Barra de confianza] 88% seguro
   
   [Botón verde] ✅ Sí, crear ticket
   [Botón azul]  ✏️ Corregir
```

---

### ✅ PASO 4: Confirmar Clasificación y Crear Ticket

**Click en el botón verde:** "✅ Sí, crear ticket"

**Qué esperar (2-5 segundos):**

```
1. Spinner de carga
2. Aparece pantalla de confirmación:
   
   ✅ (grande)
   ¡Ticket creado!
   
   Tu solicitud ha sido registrada...
   
   Número de ticket
   #123
   
   📱 Recibirás actualizaciones en Telegram
   ⏱️ Tiempo estimado: máximo 24 horas
   🔔 Te avisaremos cuando alguien atienda...
   
   [Botón azul] ➕ Crear otro ticket
```

Si ves eso ✅, el backend está creando tickets correctamente.

---

### 🔍 PASO 5: Verificar Ticket en Django Admin

**URL**: http://localhost:8000/admin

1. **Login**: admin / password

2. **Ve a: bot > Tickets**

3. **Verifica que existe tu nuevo ticket:**
   ```
   Título: (los primeros 100 chars de tu mensaje)
   Category: "Licencias & Software" (o la que clasificó)
   Subcategory: "stata_error" (o subcategoría detectada)
   Status: open
   Priority: high (o critical si detectó urgencia)
   Conversation: (debe tener un número, ej: Conversation #1)
   ```

4. **Click en el ticket:**
   ```
   ✅ Ver todos los campos rellenados correctamente
   ✅ Ver la Conversation vinculada
   ✅ Click en "Conversation #X" para ver detalles
   ```

5. **Click en Conversation:**
   ```
   ✅ Ver el texto que escribiste como mensaje
   ✅ Ver status, flow_state, etc.
   ```

---

## 🧪 TEST AVANZADOS (opcional)

### Test A: Probar todas las clasificaciones

Escribe estos textos y observa los resultados:

```
"no abro spss"
→ Esperado: Licencias & Software, HIGH

"olvide mi email"
→ Esperado: Acceso & Autenticación, MEDIUM

"no funciona la impresora"
→ Esperado: Hardware, MEDIUM

"conectarme a vpn urge"
→ Esperado: Red & Internet, HIGH

"tengo clase en 10 minutos y no puedo conectarme"
→ Esperado: Red & Internet, CRITICAL
```

### Test B: Probar botón "Corregir"

```
1. Escribe: "problema general"
2. Ver clasificación
3. Click "✏️ Corregir"
4. Bot dice: "Intenta describir con más detalles"
5. Escribe de nuevo con más palabras clave
6. Verifica que la clasificación mejoró
```

### Test C: Mobile Responsive

```
1. Abre DevTools (F12)
2. Click "Toggle device toolbar" (Ctrl+Shift+M)
3. Selecciona "iPhone 12"
4. Verifica:
   ✅ Chat ocupa todo el ancho
   ✅ Input area es usable con teclado móvil
   ✅ Burbujas se ven bien
   ✅ Botones son clickeables
```

---

## ❌ Troubleshooting

### Error: "No puedo escribir en el chat"
**Solución:**
- Verifica que estés en un usuario normal (no staff)
- Limpia localStorage: DevTools → Application → Clear All
- Recarga la página

### Error: "Tarjeta de clasificación no aparece"
**Solución:**
```powershell
# Verifica que el endpoint responde
curl -X POST "http://localhost:8000/api/classify/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"texto":"no puedo abrir stata"}'

# Debería devolver JSON con clasificación
```

### Error: "Ticket no se crea"
**Solución:**
- Abre DevTools (F12) → Network tab
- Click "Crear ticket"
- Verifica que POST /api/tickets/ retorna 201 (Created)
- Si hay error 400, mira el response body

### Error: ChatPortal no aparece (sigo viendo Dashboard)
**Solución:**
```python
# En Django admin, verifica:
python manage.py shell
>>> from django.contrib.auth.models import User
>>> u = User.objects.get(username='diego')
>>> print(f"is_staff={u.is_staff}")  # Debe ser False
>>> u.is_staff = False
>>> u.save()
```

---

## 📊 Métricas a Registrar

Mientras testeas, anota:

| Métrica | Esperado | Actual |
|---------|----------|--------|
| Tiempo login → ChatPortal | 2s | ___ |
| Tiempo escribir → clasificación | 3-5s | ___ |
| Confianza promedio | 0.75-0.95 | ___ |
| Errores clasificación | 0/5 | ___ |
| Mobile responsive | 100% | ___ |

---

## ✅ CHECKLIST FINAL

- [ ] Login como usuario normal ✅
- [ ] ChatPortal se muestra (no Dashboard)
- [ ] Puedo escribir mensaje
- [ ] API /classify/ responde en 5 segundos
- [ ] Tarjeta de clasificación es correcta
- [ ] Botón "Sí" crea ticket
- [ ] Ticket aparece en admin con datos correctos
- [ ] Conversation está vinculada
- [ ] Mobile es responsive
- [ ] Botón "Corregir" funciona
- [ ] Puedo crear múltiples tickets

**Si todos los checkmarks están ✅: PORTAL está 100% FUNCIONAL** 🎉

---

## 🚀 Próximos Pasos

Una vez validado todo:

1. **Test con técnico:**
   - Login como admin (is_staff=True)
   - Deberías ver Panel Técnico (Kanban)
   - Click en ticket → TechnicianTicketView
   - Ver Chat Telegram embebido
   - Cambiar estado/prioridad

2. **Fase 5 - IA Real:**
   - Reemplazar `classify.py` con Claude API
   - Mantener fallback a palabras clave

3. **Notificaciones:**
   - Telegram notifications cuando se crea ticket
   - Respuestas en tiempo real

---

**¡Que disfrutes el testing!** 🧪✨
