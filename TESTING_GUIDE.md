# 🧪 TESTING GUIDE — Panel Admin TechDesk

Guía paso a paso para probar todas las funcionalidades implementadas en la Fase 3a.

---

## **REQUISITOS PREVIOS**

✅ Django server corriendo: `http://127.0.0.1:8000`  
✅ ngrok activo: `https://XXXX.ngrok-free.dev -> http://localhost:8000`  
✅ Webhook registrado en Telegram  
✅ Teléfono con Telegram instalado  
✅ Haber creado superusuario admin  

---

## **PARTE 1️⃣ — PREPARACIÓN DE DATOS DE PRUEBA**

### **1.1 — Crear tickets de prueba**

Ve a Telegram y al bot, ejecuta `/start` varias veces y crea **3-4 tickets** con diferentes:
- Categorías (Hardware, Software, Red)
- Prioridades (Baja, Media, Alta)
- Ubicaciones (diferentes sedes)

**Ejemplo de flujo:**
```
Usuario: /start
Bot: [Menú principal]
Usuario: 📝 Reportar un problema
Bot: [Selecciona categoría]
Usuario: Hardware
Bot: [Selecciona subcategoría]
Usuario: Instalación PC
Bot: [Selecciona ubicación]
Usuario: Edificio SAPD
Bot: [Describe el problema]
Usuario: Mi monitor no funciona desde esta mañana
Bot: [Selecciona prioridad]
Usuario: Alta
Bot: ✅ Ticket creado #1
```

**Crea al menos 3-4 tickets con diferentes datos.**

---

## **PARTE 2️⃣ — ACCESO AL PANEL ADMIN**

### **2.1 — Abrir admin Django**

1. Abre navegador
2. Ve a: `http://127.0.0.1:8000/admin/`
3. Usuario: (el que creaste con `createsuperuser`)
4. Contraseña: (tu contraseña)

Verás el panel Django admin estándar.

---

## **PARTE 3️⃣ — EXPLORACIÓN DE LA VISTA DE TICKETS**

### **3.1 — Accede a Tickets**

En el panel admin, clickea en **"Tickets"** bajo la sección **BOT**.

Verás una tabla con esto:

```
#1 | Mi Problema | Hardware | 🔴 Alta | ⚙️ En Progreso | Diego | usuario@... | Hace 10m
#2 | Otro Caso   | Software | 🟡 Media| 🆕 Abierto     | —     | usuario@... | Hace 5m
#3 | Red caída   | Red      | 🔴🔴 Urgente | 🆕 Abierto | — | usuario@... | Hace 2m
```

### **3.2 — Familiarízate con las columnas**

| Columna | Qué Muestra |
|---------|------------|
| **#** | ID del ticket |
| **Título** | Primeros 60 caracteres |
| **Categoría** | Categoría principal |
| **Prioridad** | 🟢 Baja, 🟡 Media, 🔴 Alta, 🔴🔴 Urgente |
| **Estado** | 🆕 Abierto, 📋 Asignado, ⚙️ En progreso, ✅ Cerrado |
| **Asignado a** | Vacio o nombre del técnico |
| **Solicitante** | Nombre de quién creó el ticket |
| **Creado hace** | Tiempo transcurrido (rojo si <1h, naranja si <24h) |

### **3.3 — Prueba los FILTROS**

En el lado derecho hay filtros. Prueba cada uno:

**Filtro por ESTADO:**
- Click: "Estado" → selecciona "Abierto"
- Verás solo tickets sin asignar

**Filtro por PRIORIDAD:**
- Click: "Prioridad" → selecciona "🔴 Alta"
- Verás solo tickets de alta prioridad

**Filtro por TÉCNICO:**
- Click: "Asignado a" → verás técnicos disponibles
- Selecciona uno (o "Sin asignar" si existen)

**Filtro por CATEGORÍA:**
- Click: "Categoría" → selecciona una
- Verás tickets de esa categoría únicamente

**Filtro por FECHA:**
- Click: "Creado el" → selecciona rango
- Verás tickets creados en esa fecha

### **3.4 — Prueba la BÚSQUEDA**

En el cuadro "Search" arriba:

**Busca por título:**
```
"problema" → muestra todos los tickets con esa palabra
```

**Busca por username:**
```
"juan" → muestra tickets del usuario juan
```

**Busca por descripción:**
```
"monitor" → muestra tickets con esa palabra en descripción
```

---

## **PARTE 4️⃣ — PRUEBA LA ACCIÓN "ASIGNAR A MÍ"**

### **4.1 — Preparar tickets abiertos**

1. Filtra por Estado: "Abierto" (sin asignar)
2. Deberías ver al menos 2-3 tickets

### **4.2 — Selecciona tickets**

1. En la izquierda de cada ticket, hay un checkbox
2. Selecciona **1 o 2 tickets** que estén "Abiertos"
3. En la parte de abajo, verás: "Action: Selecciona una acción..."

### **4.3 — Ejecuta la acción**

1. Click en el dropdown "Selecciona una acción"
2. Selecciona: **"✋ Asignar a mí"**
3. Click en botón gris "Ejecutar"
4. Verás mensaje: **"✅ 2 ticket(s) asignado(s) exitosamente"**

### **4.4 — Verifica cambios EN ADMIN**

1. Recarga la página (F5)
2. Los tickets que seleccionaste ahora dicen:
   - **Estado**: 📋 Asignado (en lugar de 🆕 Abierto)
   - **Asignado a**: Tu nombre (en lugar de —)

### **4.5 — Verifica NOTIFICACIÓN EN TELEGRAM** 📱

En tu teléfono, abre Telegram y ve el bot. Debería mostrar:

```
🔔 [Usuario similar a un técnico]

Tu ticket #2 ha sido asignado a [Tu nombre].
🔧 Nuestro equipo está trabajando en tu caso.

Categoría: Hardware
```

✅ **Si ves este mensaje, ¡la notificación funciona!**

---

## **PARTE 5️⃣ — PRUEBA LA ACCIÓN "MARCAR COMO EN PROGRESO"**

### **5.1 — Selecciona tickets asignados**

1. Filtra por Estado: "Asignado"
2. Deberías ver los tickets que acabas de asignar
3. Selecciona 1 ticket

### **5.2 — Ejecuta la acción**

1. Dropdown "Selecciona una acción"
2. Selecciona: **"⚙️ Marcar como En progreso"**
3. Click "Ejecutar"
4. Verás: **"✅ 1 ticket(s) marcado(s) como En progreso"**

### **5.3 — Verifica en ADMIN**

1. Recarga (F5)
2. El ticket ahora dice: **Estado: ⚙️ En progreso**

### **5.4 — Verifica NOTIFICACIÓN EN TELEGRAM** 📱

Deberías recibir:

```
📌 Actualización de tu Ticket #2

Tu ticket #2 está siendo procesado.
⏳ Nuestro equipo está trabajando en la solución.

Categoría: Hardware
```

✅ **¡Funciona!**

---

## **PARTE 6️⃣ — PRUEBA LA ACCIÓN "MARCAR COMO RESUELTO"**

### **6.1 — Selecciona tickets en progreso**

1. Filtra por Estado: "En progreso"
2. Selecciona 1 ticket

### **6.2 — Ejecuta la acción**

1. Dropdown "Selecciona una acción"
2. Selecciona: **"✅ Marcar como Resuelto"**
3. Click "Ejecutar"
4. Verás: **"✅ 1 ticket(s) marcado(s) como Resuelto"**

### **6.3 — Verifica en ADMIN**

1. Recarga (F5)
2. El ticket ahora dice: **Estado: ✅ Cerrado**

### **6.4 — Verifica NOTIFICACIÓN EN TELEGRAM** 📱

Deberías recibir:

```
📌 Actualización de tu Ticket #2

✅ ¡Tu ticket #2 ha sido RESUELTO!

Categoría: Hardware
Tiempo de resolución: 15m

Si tienes más preguntas, usa /start para crear un nuevo ticket.
```

✅ **¡Funciona con duración exacta!**

---

## **PARTE 7️⃣ — PRUEBA LA VISTA DETALLADA**

### **7.1 — Click en cualquier ticket**

En la lista de tickets, click en el **número (#1, #2, etc.)**

Se abrirá la vista detallada con secciones:

### **7.2 — Información del Ticket**

```
📋 INFORMACIÓN DEL TICKET
  - Usuario: [Nombre] (@username)
              ID: 56789
  - Título: Hardware - Instalación PC
  - Descripción: Mi monitor no funciona desde esta mañana
```

### **7.3 — Categorización**

```
🏷️ CATEGORIZACIÓN
  - Categoría: HARDWARE
  - Subcategoría: Instalación PC
  - Ubicación: Edificio SAPD
```

### **7.4 — Gestión**

```
⚙️ GESTIÓN
  - Prioridad: 🔴 Alta
  - Estado: ✅ Cerrado
  - Asignado a: [Tu nombre]
```

### **7.5 — Historial de Mensajes (Expandible)**

Click en **"Historial de Mensajes"** para expandir:

Verás todos los mensajes de la conversación del usuario:

```
💬 HISTORIAL DE MENSAJES
👤 Usuario (2026-04-05 15:30)
  "Hola, mi monitor no funciona"

🤖 Bot (2026-04-05 15:31)
  "¿En qué edificio estás?"

👤 Usuario (2026-04-05 15:32)
  "Edificio SAPD, bloque C"

...
```

### **7.6 — Historial de Cambios (TicketUpdate)**

Abajo verás tabla **"Cambios de Tickets":**

```
Acción          | Quién    | Cuando              | Detalles
─────────────────────────────────────────────────────────
Asignado a      | Yo       | 2026-04-05 15:45   | Diego Marín
Estado cambió   | Yo       | 2026-04-05 16:00   | Abierto → En progreso
Resuelto        | Yo       | 2026-04-05 16:15   | Cerrado después de 45 min
```

✅ **Auditoría completa visible!**

---

## **PARTE 8️⃣ — PRUEBA LA VISTA DE CAMBIOS (TicketUpdate)**

### **8.1 — En el admin, click en "Cambios de Tickets"**

Verás una lista con **TODOS** los cambios que ha habido en los tickets:

```
Ticket #1 | Asignado a técnico    | Diego Marín | 2026-04-05 15:45
Ticket #1 | Estado cambió         | Diego Marín | 2026-04-05 16:00
Ticket #2 | Resuelto              | Diego Marín | 2026-04-05 16:15
```

Esto es **auditoría inmutable**: no se puede eliminar, no se puede editar.

### **8.2 — Filtros útiles en TicketUpdate**

- **Por Acción**: ver solo "Asignado", "Estado cambió", etc.
- **Por Técnico**: ver cambios hechos por cada técnico
- **Por Fecha**: cambios en un rango de fechas

---

## **CHECKLIST DE VALIDACIÓN** ✅

Marca con ✅ lo que probaste:

- [ ] Crear tickets desde bot
- [ ] Filtrar por estado/prioridad/categoría/técnico
- [ ] Acción "Asignar a mí" funciona
- [ ] Usuario recibe notificación de asignación
- [ ] Acción "En progreso" funciona
- [ ] Usuario recibe notificación de progreso
- [ ] Acción "Resuelto" funciona
- [ ] Usuario recibe notificación de resolución **con duración**
- [ ] Vista detallada muestra todo correctamente
- [ ] Historial de mensajes visible
- [ ] Historial de cambios (TicketUpdate) aparece
- [ ] Filtros en TicketUpdate funcionan
- [ ] No se puede crear ticket manualmente desde admin
- [ ] No se puede eliminar un ticket
- [ ] Campos read-only están protegidos

---

## **🐛 TROUBLESHOOTING**

### **Problema: No recibo notificaciones en Telegram**

**Solución:**
1. Verifica que el webhook está registrado: 
   ```powershell
   $BOT_TOKEN = "8700377163:...";
   Invoke-WebRequest -Uri "https://api.telegram.org/bot$BOT_TOKEN/getWebhookInfo" -UseBasicParsing | Select-Object -ExpandProperty Content
   ```

2. Verifica que ngrok está corriendo y la URL es la correcta

3. Revisa logs en terminal de Django para errores

### **Problema: Error al hacer clic en acción**

**Solución:**
1. Recarga admin (F5)
2. Asegúrate de haber seleccionado al menos 1 ticket
3. Revisa console del navegador (F12 → Console)

### **Problema: Usuario no ve notificación**

**Solución:**
1. En Telegram, escribe `/start` al bot para forzar notificación
2. Revisa que el usuario existe en TelegramUser (admin → Usuarios Telegram)
3. Verifica telegram_id es correcto

---

## **Próximos Pasos** 🚀

Si todas las pruebas pasan:
- ✅ Fase 3a completada y validada
- 📆 Próxima: **Fase 3b — API REST Django**

Si hay problemas:
- Reportar en orden con:
  - Qué probaste
  - Qué esperabas
  - Qué viste
  - Errores en console

---

**Última actualización**: 5 de abril de 2026  
**Próxima sesión**: Fase 3b — API REST Django con JWT
