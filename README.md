# 🎫 TechDesk v0.2.0 — Sistema de Soporte TI

**Sistema integral de soporte técnico institucional** para universidades.

Usuarios reporten problemas vía Telegram bot → Técnicos gestionen desde admin web → Exportación a GLPI.

---

## 📊 Estado del Proyecto

```
v0.1.0 ✅ COMPLETADO (Bot + Webhook + Export)
v0.2.0 ✅ COMPLETADO (Admin Panel + Audit Trail + Documentación)
v0.3.0 ⏳ PRÓXIMO   (API REST + React Portals)
```

**Versión actual**: 0.2.0  
**Última actualización**: 5 de abril de 2026  
**Código escrito**: ~3,330 líneas (código + documentación)

---

## 🛠️ Stack Tecnológico

| Componente | Tech | Versión |
|-----------|------|---------|
| **Backend** | Python + Django | 3.12 + 4.2 |
| **Bot** | python-telegram-bot | 20.7 |
| **BD** | SQLite (dev) / MySQL (prod) | 3.x / 8.0 |
| **Admin** | Django Admin (custom) | 4.2 |
| **Frontend** | React + Tailwind | 18.x (v0.3+) |
| **API** | Django REST Framework | 3.14 (v0.3+) |
| **Desarrollo** | ngrok (local webhook) | 3.x |
| **Integración** | GLPI API REST | 10.x (v0.4+) |

---

## 📁 Estructura del Proyecto

```
techdesk/
├── 📄 README.md                    ← Estás aquí
├── 📄 CHANGELOG.md                 ← Historial de versiones
├── 📄 TESTING_GUIDE.md             ← Cómo testear admin panel
├── 📄 ADMIN_GUIDE.md               ← Guía para técnicos
├── 📄 USER_GUIDE.md                ← Guía para usuarios (bot)
├── 📄 DEPLOYMENT_GUIDE.md          ← Cómo desplegar a producción
├── 📄 ROADMAP.md                   ← Plan v0.3 → v1.1
│
├── config/                         → Configuración Django
│   ├── settings.py                (DEBUG, BASE_DIR, INSTALLED_APPS, etc.)
│   ├── urls.py                    (Rutas principales)
│   ├── asgi.py
│   └── wsgi.py
│
├── bot/                           → Lógica principal
│   ├── models.py                  (5 modelos: TelegramUser, Conversation, Message, Ticket, TicketUpdate)
│   ├── handlers.py                (5-step bot flow + notification functions)
│   ├── views.py                   (Webhook endpoint + enhanced logging)
│   ├── admin.py                   (REESCRITO: Admin professional con 450 líneas)
│   ├── constants.py               (Categorías, ubicaciones, prioridades)
│   ├── export_utils.py            (CSV/JSON/GLPI export functions)
│   ├── urls.py                    (Rutas del bot)
│   ├── apps.py
│   ├── tests.py
│   │
│   ├── migrations/                (Historia de cambios BD)
│   │   ├── 0001_initial.py
│   │   ├── 0002_conversation_flow_state_and_more.py
│   │   └── 0003_ticketupdate.py
│   │
│   └── management/commands/       (CLI Commands)
│       └── export_tickets.py      (Exportar a GLPI formato)
│
├── venv/                          → Entorno virtual Python (NO subir a git)
├── db.sqlite3                     → Base de datos SQLite
├── manage.py                      → Django CLI
├── requirements.txt               → Dependencias Python
└── .env                           → Variables de entorno (NO subir a git)
```

---

## 🚀 Cómo Empezar (Dev)

### **Paso 1: Clonar e instalar**

```powershell
cd C:\Users\diego\Desktop\techdesk
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### **Paso 2: Configurar `.env`**

Crear archivo `.env` en la raíz:

```
SECRET_KEY=django-insecure-techdesk-desarrollo-2026
DEBUG=True
TELEGRAM_BOT_TOKEN=8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8
```

### **Paso 3: Inicializar BD**

```powershell
python manage.py migrate
```

### **Paso 4: Criar superuser**

```powershell
python manage.py createsuperuser
# Usuario: admin
# Contraseña: (elige una)
```

### **Paso 5: Arrancar servidor**

**Terminal 1 — Django:**
```powershell
python manage.py runserver
# http://127.0.0.1:8000/admin
```

**Terminal 2 — Webhook (ngrok):**
```powershell
ngrok http 8000
# Copia la URL que aparece: https://XXXX-XXXX.ngrok-free.dev
```

**Terminal 3 — Registrar webhook:**
```powershell
# PowerShell:
$TOKEN = "8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8"
$URL = "https://tu-ngrok-url.ngrok-free.dev/bot/webhook/"
$FULL = "https://api.telegram.org/bot$TOKEN/setWebhook?url=$URL"
Invoke-WebRequest -Uri $FULL
```

---

## 📱 Usar el Bot

1. **Abre Telegram** → Busca `@TechDeskUniBot`
2. **Presiona `/start`**
3. **Sigue los 5 pasos** para crear un ticket:
   - Categoría
   - Subcategoría
   - Ubicación
   - Descripción
   - Prioridad

Ver **[USER_GUIDE.md](USER_GUIDE.md)** para más detalles.

---

## 👨‍💼 Administrar Tickets (Técnicos)

1. **Abre** `http://127.0.0.1:8000/admin`
2. **Login** con tu usuario admin
3. **Ve a "Tickets"**
4. **Usa filtros y acciones**:
   - Filtrar por Estado, Prioridad, Categoría, Asignado a
   - Acciones: "Asignar a mí", "Marcar en progreso", "Marcar resuelto"
   - Ver historial completo de cambios

Ver **[ADMIN_GUIDE.md](ADMIN_GUIDE.md)** para tutorial completo.

---

## ✅ Fase 1 (v0.1.0)

---

## ✅ Fase 1 (v0.1.0)

**Estado**: Completada

**Features**:
- ✅ Bot responde `/start` con menú
- ✅ Webhook de Telegram via ngrok
- ✅ Mensajes guardados en SQLite
- ✅ Modelos BD: TelegramUser, Conversation, Message, Ticket
- ✅ Panel /admin funcional
- ✅ Exportación a CSV/JSON

**Duración**: 1.5 días

---

## ✅ Fase 2 (v0.2.0)

**Estado**: Completada + Documentada

### **2a — Flujo Conversacional (5 pasos)**

El usuario sigue estos pasos en Telegram:

```
1. /start
   ↓
2. Selecciona CATEGORÍA (9 opciones)
   ├─ Gestión de Usuarios
   ├─ Hardware
   ├─ Impresoras
   ├─ Red & Internet
   ├─ Software & Licencias
   ├─ Audiovisual & Streaming
   ├─ Eventos
   └─ Otro
   ↓
3. Selecciona SUBCATEGORÍA (~85 opciones según categoría)
   ├─ Creación usuario
   ├─ Cambio contraseña
   ├─ Instalación software
   └─ ...
   ↓
4. Selecciona UBICACIÓN (8 sedes)
   ├─ Edificio SAPD
   ├─ ED. MRP
   ├─ ED. JORGE RUIZ
   └─ ...
   ↓
5. ESCRIBE descripción del problema
   (entrada libre de texto)
   ↓
6. Selecciona PRIORIDAD (4 niveles)
   ├─ 🟢 Baja
   ├─ 🟡 Media
   ├─ 🔴 Alta
   └─ 🔴🔴 Urgente
   ↓
7. ✅ TICKET CREADO
   Se guarda en BD y técnicos reciben notificación
```

**Código**: 
- `handlers.py` (450 líneas) — 5 handler functions + state machine
- `constants.py` (300 líneas) — Categorías, subcategorías, ubicaciones
- `models.py` (actualizado) — `flow_state` + `temp_*` fields

### **2b — Notificaciones Automáticas**

Bot notifica a usuario en Telegram cuando:
- ✅ Ticket fue asignado a un técnico
- ✅ Técnico comenzó a trabajar
- ✅ Ticket fue resuelto (con tiempo de resolución)

**Código**:
- `notify_user_about_status_change()` en handlers.py
- `notify_technician_assignment()` en handlers.py

### **2c — Exportación a GLPI**

Exporta tickets a formato GLPI:

```powershell
# CSV
python manage.py export_tickets --format csv

# JSON
python manage.py export_tickets --format json --filter high

# Batch import para GLPI
python manage.py export_tickets --glpi-format
```

**Código**:
- `export_utils.py` (350 líneas)
- `management/commands/export_tickets.py` (150 líneas)

### **2d — Panel Admin Profesional**

**Features**:
- ✅ Tabla con 8 columnas (ID, Título, Categoría, Prioridad, Estados, Asignado, Usuario, Tiempo)
- ✅ 5 filtros: Estado, Prioridad, Categoría, Asignado a, Fecha
- ✅ 8 búsquedas: Título, Descripción, Categoría, Usuario, Ubicación, etc.
- ✅ 3 acciones custom:
  - **"✋ Asignar a mí"** → Cambiar status, notificar usuario
  - **"⚙️ Marcar en progreso"** → Cambiar status, notificar
  - **"✅ Marcar resuelto"** → Cambiar status, calcular duración, notificar
- ✅ Historial completo (modelo `TicketUpdate`)
- ✅ Campos protegidos (no editable)
- ✅ Colores y emojis

**Código**:
- `admin.py` (REESCRITO: 450 líneas)

### **2e — Audit Trail (TicketUpdate)**

Cada cambio se graba con:
- Qué cambió (action: assigned, status_changed, priority_changed)
- Quién lo cambió (changed_by: usuario)
- Valores antes/después (old_value, new_value)
- Timestamp

No se puede eliminar ni editar (inmutable).

**Código**:
- `TicketUpdate` model en models.py

### **2f — Documentación Completa**

```
📄 TESTING_GUIDE.md      → Cómo testear admin (8 secciones, 15 test cases)
📄 ADMIN_GUIDE.md        → Guía para técnicos (350 líneas, en español simple)
📄 USER_GUIDE.md         → Guía para usuarios (350 líneas, en español simple)
📄 DEPLOYMENT_GUIDE.md   → Cómo desplegar (Heroku, DigitalOcean, PythonAnywhere)
📄 ROADMAP.md            → Plan v0.3 a v1.1 (phases, timelines, features)
📄 CHANGELOG.md          → Historial de versiones
```

**Duración**: 0.5 días (today)

---

## ⏳ Fase 3 (v0.3.0 — PRÓXIMO)

**Estado**: Planeado

**Duración estimada**: 2-3 semanas

### **3a — API REST (Django REST Framework)**

Endpoints para React:

```
POST   /api/auth/login/              → JWT token
POST   /api/auth/logout/             → Logout
GET    /api/user/profile/            → User info
GET    /api/tickets/                 → List tickets (con filtros)
POST   /api/tickets/                 → Create ticket
GET    /api/tickets/{id}/            → View ticket
PATCH  /api/tickets/{id}/            → Update (staff only)
GET    /api/tickets/{id}/messages/   → Messages history
GET    /api/export/csv/              → Download CSV
GET    /api/stats/dashboard/         → Dashboard stats
```

**Stack**:
- djangorestframework 3.14
- djangorestframework-simplejwt 5.3
- django-cors-headers 4.3

### **3b — React User Portal**

Users can:
- 👤 Login con username/password o SSO
- 🎫 Create tickets (5-step form)
- 📋 View my tickets (filtrar, buscar)
- 👀 View ticket detail (messages, updates)
- 📈 Track resolution time

**Tech**: React 18 + Vite + Tailwind + React Router

### **3c — React Technician Dashboard**

Technicians can:
- 📊 Kanban board (5 columns: Open, Assigned, In Progress, Resolved, Closed)
- 🎯 Drag & drop tickets
- 👁️ View my tickets
- 📈 See my statistics (avg resolution time, tickets/day)
- ⚙️ Quick actions (assign, start, mark done)

**Tech**: React 18 + Tailwind + react-beautiful-dnd

---

## 📂 Modelos de Datos

### **TelegramUser**

```python
telegram_id: int              # ID de Telegram (unique)
username: str                 # @username
first_name: str               # Nombre
last_name: str                # Apellido
is_technician: bool           # ¿Es técnico?
created_at: DateTime          # Cuándo se registró
```

### **Conversation**

```python
user: ForeignKey(TelegramUser)      # Usuario
status: str                         # open/pending/closed/escalated
flow_state: str                     # Dónde está en el flujo (7 states)
temp_category: str                  # Almacenado temporalmente
temp_subcategory: str               # Almacenado temporalmente
temp_location: str                  # Almacenado temporalmente
temp_title: str                     # Almacenado temporalmente
created_at: DateTime
updated_at: DateTime
```

### **Message**

```python
conversation: ForeignKey           # Conversación
sender: str                        # "user" o "bot"
text: Text                         # Contenido mensaje
created_at: DateTime
```

### **Ticket**

```python
conversation: OneToOneField         # Linked conversation
title: str                         # "Monitor no funciona"
description: Text                 # Descripción completa
category: str                      # "Hardware"
subcategory: str                   # "Monitor"
location: str                      # "Edificio SAPD"
priority: str                      # low/medium/high/urgent
status: str                        # open/assigned/in_progress/closed
assigned_to: ForeignKey(User)      # Técnico
created_at: DateTime
updated_at: DateTime
```

### **TicketUpdate** (NEW in v0.2.0)

```python
ticket: ForeignKey(Ticket)         # Ticket
action: str                        # assigned/status_changed/priority_changed/note_added
changed_by: ForeignKey(User)       # Quién hizo el cambio
old_value: str                     # Valor anterior
new_value: str                     # Valor nuevo
note: Text                         # Nota para auditoría
created_at: DateTime               # Immutable
```

---

## 🔑 Configuración Importante

### **constants.py**

Define categorías, subcategorías, ubicaciones y prioridades:

```python
CATEGORIES = {
    "USUARIOS": {
        "display_name": "👤 Gestión de Usuarios",
        "subcategories": [
            "Creación usuario",
            "Cambio contraseña",
            ...
        ]
    },
    ...
}

LOCATIONS = [
    "Edificio SAPD",
    "ED. MRP",
    ...
]

PRIORITIES = [
    ("low", "🟢 Baja"),
    ("medium", "🟡 Media"),
    ("high", "🔴 Alta"),
    ("urgent", "🔴🔴 Urgente"),
]
```

Para agregar categorías nuevas: Edita `constants.py` y reinicia.

### **settings.py**

Configuración Django:

```python
DEBUG = False  # En producción
ALLOWED_HOSTS = ['127.0.0.1', 'localhost']  # Tu dominio en produc
CSRF_TRUSTED_ORIGINS = ['https://tu-dominio.com']
TIME_ZONE = 'America/Bogota'
USE_TZ = True
```

### **.env (desarrollo)**

```
SECRET_KEY=django-insecure-...
DEBUG=True
TELEGRAM_BOT_TOKEN=8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8
```

---

## 🧪 Testing

Ver **[TESTING_GUIDE.md](TESTING_GUIDE.md)** para:
- Cómo acceder al admin
- Cómo crear tickets de prueba
- Cómo testear cada acción
- Checklist de 15 items
- Troubleshooting

**Comando para validar configuración**:
```powershell
python manage.py check
# Salida esperada: "System check identified no issues"
```

---

## 📤 Desplegar a Producción

Ver **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** para:

**Opción A — Heroku** (Más fácil)
- Free tier disponible
- Solo click y listo
- Dominio: `tu-app.herokuapp.com`

**Opción B — DigitalOcean** (Más control)
- Costo: ~$20/mes
- Full control
- Dominio personalizado: `soporte.universidad.edu.co`

**Opción C — PythonAnywhere** (Intermedio)
- $5/mes
- Muy fácil setup
- Buen balance costo/complejidad

---

## 📊 Roadmap Completo

Ver **[ROADMAP.md](ROADMAP.md)** para:

```
v0.1.0 ✅ Bot + Webhook + Export (DONE)
v0.2.0 ✅ Admin + Audit Trail (DONE)
v0.3.0 ⏳ REST API + React Portals (2-3 weeks)
v0.4.0 ⏳ GLPI Integration (3-4 weeks)
v0.5.0 ⏳ Advanced Features (2 weeks)
v1.0.0 ⏳ IA Classification + ML (4-6 weeks)
v1.1.0 ⏳ Enterprise Features (3+ weeks)

Timeline: 4-5 meses para v1.0 (de 1 persona)
```

---

## 📚 Documentación Disponible

| Documento | Para | Contenido |
|-----------|------|----------|
| **USER_GUIDE.md** | Usuarios | Cómo crear tickets desde bot |
| **ADMIN_GUIDE.md** | Técnicos | Cómo gestionar tickets |
| **TESTING_GUIDE.md** | QA/Testing | Test cases detallados |
| **DEPLOYMENT_GUIDE.md** | DevOps | Cómo desplegar a producción |
| **ROADMAP.md** | Planeación | Plan v0.3 → v1.1 |
| **CHANGELOG.md** | Historial | Qué cambió en cada versión |
| **README.md** | Overview | Estás leyendo esto |

---

## 🆘 Troubleshooting

### **Bot no recibe mensajes**

1. Verifica webhook status:
   ```powershell
   $TOKEN = "8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8"
   curl "https://api.telegram.org/bot$TOKEN/getWebhookInfo"
   ```

2. Comprueba que ngrok está corriendo y la URL es nueva
3. Reregistra webhook con URL nueva

### **Admin panel no carga**

1. Verifica `python manage.py check`
2. Comprueba `python manage.py runserver` está activo
3. Limpia cache: Ctrl+Shift+Del en browser

### **Base de datos corrupta**

```powershell
# Backup actual
python manage.py dumpdata > backup.json

# Revertir
python manage.py flush  # ⚠️ BORRA TODO
python manage.py migrate
python manage.py loaddata backup.json
```

---

## 🤝 Contribuir

1. Branch nuevo: `git checkout -b feature/mi-feature`
2. Commits descriptivos: `git commit -m "Add feature X"`
3. Push: `git push origin feature/mi-feature`
4. Create PR

---

## 📞 Soporte

- **Documentación**: Lee archivos .md primero
- **Errores**: Mira las logs en terminal
- **Telegram API**: [core.telegram.org/bots](https://core.telegram.org/bots)
- **Django Docs**: [docs.djangoproject.com](https://docs.djangoproject.com)

---

**TechDesk v0.2.0**  
Desarrollado con ❤️ para universidades  
Última actualización: 5 de abril de 2026

---

## Arquitectura del Flujo de Tickets

```
Usuario envía /start
    ↓
Bot muestra Menú Principal
    ↓
Usuario clickea "Reportar un problema"
    ↓
flow_state = "awaiting_category"
Bot pregunta: ¿Cuál es el área del problema?
    ↓
Usuario selecciona categoría → Se guarda en temp_category
flow_state = "awaiting_subcategory"
Bot pregunta: ¿Tipo específico?
    ↓
Usuario selecciona subcategoría → Se guarda en temp_subcategory
flow_state = "awaiting_location"
Bot pregunta: ¿Dónde está el problema?
    ↓
Usuario selecciona ubicación → Se guarda en temp_location
flow_state = "awaiting_description"
Bot pide: Describe el problema
    ↓
Usuario escribe descripción → Se guarda en temp_title
flow_state = "awaiting_priority"
Bot pregunta: ¿Qué prioridad tiene?
    ↓
Usuario selecciona prioridad
    ↓
✅ TICKET CREADO
Se crea objeto Ticket con todos los datos
Se limpia la Conversation (temp_*)
Se envía confirmación al usuario con número de caso
```

---

## Comandos Útiles

### Crear superusuario para admin
```powershell
python manage.py createsuperuser
```

### Ver todas las migraciones
```powershell
python manage.py showmigrations
```

### Crear nueva migración después de cambiar modelos
```powershell
python manage.py makemigrations
python manage.py migrate
```

### Abrir shell interactivo de Django
```powershell
python manage.py shell
```

### Exportar tickets vía Python shell
```powershell
python manage.py shell

# Dentro del shell:
from bot.models import Ticket
from bot.export_utils import export_tickets_to_csv

todos = Ticket.objects.all()
csv, filename = export_tickets_to_csv(todos)
print(f"Archivo guardado: {filename}")
```

---

## Roadmap Completo

| Fase | Estado | Descripción |
|------|--------|------------|
| **1** | ✅ Completa | Bot básico + Admin + Webhook + SQLite |
| **2** | 🚀 **EN CURSO** | **Flujo completo tickets + Exportación GLPI + Notificación técnicos** |
| **3** | 📋 Próxima | Dashboard React + Tailwind + API REST Django |
| **4** | 📋 Próxima | Integración API REST GLPI (crear tickets directo) |
| **5** | 📋 Próxima | IA conversacional para clasificación automática |

---

## Próximas Acciones (Fin de Fase 2)
- [ ] Notificación a técnicos asignados vía Telegram
- [ ] Vista "Ver mis tickets" funcional
- [ ] Integración "Hablar con un técnico" live
- [ ] Mejoras de UX en los botones
- [ ] Tests unitarios del flujo

---

## Preguntas Frecuentes

**P: ¿Cómo agregó un nuevo técnico?**
R: Abre http://127.0.0.1:8000/admin → Usuarios Telegram → Agrega un usuario y marca "is_technician = True"

**P: ¿Dónde guardo los archivos exportados?**
R: En la raíz del proyecto, los archivos CSV/JSON se generan en `techdesk/techdesk_tickets_YYYYMMDD_HHMMSS.csv`

**P: ¿Cómo veo los tickets creados?**
R: http://127.0.0.1:8000/admin/bot/ticket/

**P: ¿Puedo usar esto en producción?**
R: Por ahora es desarrollo local. Para producción necesitas:
   - SQLite → MySQL
   - ngrok → Servidor con dominio real
   - Secretos seguros en variables de entorno
   - HTTPS forzado

---

**Última actualización**: 5 de abril de 2026 — Fase 2 Implementada