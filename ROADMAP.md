# 🗺️ ROADMAP — TechDesk v0.2.0 → v1.1.0

**Plan de desarrollo y milestones del proyecto.**

---

## **LÍNEA DE TIEMPO GENERAL** 📅

```
       v0.1.0          v0.2.0              v0.3.0           v1.0.0          v1.1.0
         |               |                   |                |               |
       FASE 1          FASE 2              FASE 3           FASE 4          FASE 5
       FASE 2        + FASE 3a           + REST API       + GLPI INT.      + IA
         |               |                   |                |               |
      Hoy          ✅ COMPLETADO       Próximas 2-3      Próximo mes    Próximos 3
    (4 apr)      (4-5 apr 2026)       semanas            (junio 2026)    meses

Línea de tiempo: ────────────────────────────────────────────────────────────→
Esfuerzo:       ██████  ███████████████  ███████████  ████████████  ██████████
```

---

## **v0.1.0 — Bot + Webhook + Export** ✅ COMPLETADO

**Duración**: 1.5 días de desarrollo  
**Estado**: ✅ En producción (localmente)

### Features:

```
✅ Bot de Telegram con /start
✅ 5-step conversational flow
✅ SQLite persistencia
✅ Export a CSV/JSON
✅ Webhook con ngrok
✅ Management commands
```

### Técnicamente:

- Python 3.12 + Django 4.2
- python-telegram-bot 20.7
- SQLite + migrations
- constants.py + export_utils.py

### Qué creaste:

```
bot/
  ├── models.py (Conversation, Message, Ticket, TelegramUser)
  ├── handlers.py (5 pasos)
  ├── views.py (webhook)
  ├── constants.py
  ├── export_utils.py
  └── management/commands/export_tickets.py
```

### Archivos:

- models.py: 280 líneas
- handlers.py: 300 líneas
- constants.py: 300 líneas
- export_utils.py: 350 líneas

**Total**: ~1,230 líneas

---

## **v0.2.0 — Admin Panel + Audit Trail** ✅ COMPLETADO HOYC

**Duración**: 0.5 días (this session)  
**Estado**: ✅ Listo para testing

### Features:

```
✅ Panel admin profesional
✅ Filtros avanzados (5 tipos)
✅ Búsqueda full-text (8 campos)
✅ 3 custom actions con notificaciones
✅ Audit trail completo (TicketUpdate)
✅ Historial de cambios
✅ Readonly protection
✅ Color-coded status/priority
```

### Técnicamente:

- admin.py reescrito (450 líneas)
- TicketUpdate model (nuevo)
- Notification functions
- Enhanced migrations

### Qué creaste:

```
bot/
  ├── admin.py (REESCRITO: 450 líneas)
  ├── models.py (+ TicketUpdate)
  └── handlers.py (+ notify_* functions)

migrations/
  ├── 0002_conversation_flow_state_*
  └── 0003_ticketupdate
```

### Documentación:

```
✅ TESTING_GUIDE.md (400 líneas, 8 secciones, 15 test cases)
✅ CHANGELOG.md (250 líneas, v0.1 + v0.2)
✅ ADMIN_GUIDE.md (350 líneas, guía para técnicos)
✅ USER_GUIDE.md (350 líneas, guía para usuarios)
✅ DEPLOYMENT_GUIDE.md (300 líneas, 3 opciones de hosting)
```

**Total agregado**: ~1,050 líneas (código + docs)

---

## **v0.3.0 — REST API + React Portals** ⏳ PRÓXIMA (2-3 semanas)

**Duración estimada**: 2-3 semanas  
**Dependencias**: Completar testing de v0.2.0  
**Prioridad**: 🔴 ALTA

### Features:

```
⏳ Django REST Framework endpoints
⏳ JWT authentication (login/logout)
⏳ React user portal (create tickets, view status)
⏳ React technician dashboard (Kanban view)
⏳ Real-time notifications (WebSockets)
⏳ CORS headers configurado
⏳ Rate limiting
⏳ API documentation (Swagger)
```

### Sub-fases:

#### **Phase 3b: API REST (1 semana)**

**Endpoints:**

```python
# Auth
POST   /api/auth/login/              # {username, password} → {token, user}
POST   /api/auth/logout/             # Invalidar token
POST   /api/auth/refresh/            # Refresh JWT token
GET    /api/user/profile/            # {user_id, name, role, email}

# Tickets (usuario)
GET    /api/tickets/                 # [tickets], con filters (status, priority)
POST   /api/tickets/                 # Crear nuevo
GET    /api/tickets/{id}/            # Detalles completos
GET    /api/tickets/{id}/messages/   # Historial de mensajes
GET    /api/tickets/{id}/updates/    # Historial de cambios

# Tickets (técnico, solo staff)
PATCH  /api/tickets/{id}/            # Actualizar status/prioridad/asignado
POST   /api/tickets/{id}/notes/      # Agregar nota interna
DELETE /api/tickets/{id}/            # [solo admin]

# Export (solo staff)
POST   /api/export/glpi/             # Exportar a GLPI formato
GET    /api/export/csv/              # CSV descargable

# Stats (dashboard, solo staff)
GET    /api/stats/dashboard/         # Tickets abiertos, resueltos, promedio tiempo
GET    /api/stats/technician/{id}/   # Stats del técnico
```

**Stack:**

```
django-rest-framework==3.14.0
djangorestframework-simplejwt==5.3.0
django-cors-headers==4.3.1
```

**Archivos a crear:**

```
bot/
  ├── api/
  │   ├── serializers.py         (100 líneas)
  │   ├── views.py               (300 líneas)
  │   ├── urls.py                (50 líneas)
  │   ├── permissions.py         (50 líneas)
  │   ├── pagination.py          (30 líneas)
  │   └── throttling.py          (30 líneas)
  └── management/commands/
      └── generate_api_docs.py   (100 líneas)

config/
  ├── settings.py                (+100 líneas de configuración)
  └── urls.py                    (+5 líneas)
```

**Estimado**: ~750 líneas código

---

#### **Phase 3c: React User Portal (1 semana)**

**Tech Stack:**

```
React 18 + Vite
Tailwind CSS
React Router v6
Zustand (state management)
axios (HTTP client)
react-query (data fetching)
```

**Pages:**

```
/login                  # Login form
/dashboard              # View my tickets
/tickets/new            # Create ticket (5-step form)
/tickets/{id}           # View details + messages
/tickets/{id}/edit      # Edit (si no asignado)
/settings               # Profile, preferences
```

**Components:**

```
LoginForm
TicketCard
TicketList (con filtros)
TicketForm (5 steps)
TicketDetail (con historial)
NotificationBell (Telegram → web)
```

**Estimado**: 2,000-2,500 líneas (React + Tailwind)

---

#### **Phase 3d: React Technician Dashboard (1 semana)**

**Tech Stack:** Same as 3c (React 18 + Vite)

**Pages:**

```
/dashboard              # Kanban view (5 columnas)
/tickets/assigned       # Mis tickets
/tickets/all            # Todos (filtrar por categoría)
/stats                  # Mis estadísticas
/settings               # Preferencias
```

**Components:**

```
KanbanBoard            # Drag & drop (5 columnas)
TicketCardAdvanced     # Drag version
QuickActions           # Assign to me, Mark progress, etc.
StatsChart             # Gráficos de resolución
TeamBoard              # Ver otros técnicos
```

**Estimado**: 2,500-3,000 líneas (React + Tailwind)

---

### **Resumen Phase 3:**

```
3b API:        ~750 líneas (Python)
3c User Portal: ~2,500 líneas (React)
3d Tech Dash:  ~2,500 líneas (React)
─────────────────────────────────────
Total v0.3.0:  ~5,750 líneas
```

---

## **v0.4.0 — GLPI Integration** ⏳ (Próximo mes)

**Duración estimada**: 3-4 semanas  
**Dependencias**: v0.3.0 completo  
**Prioridad**: 🟡 MEDIA

### Features:

```
⏳ Sincronización bidireccional con GLPI
⏳ Importar tickets de GLPI a TechDesk
⏳ Exportar tickets de TechDesk a GLPI
⏳ Webhook receptor para cambios GLPI
⏳ Mapeo automático de categorías
⏳ Sincronización de técnicos/usuarios
⏳ Dashboard integrado
```

### Componentes:

```
bot/integrations/
  ├── glpi_client.py        (200 líneas)
  ├── sync_scheduler.py     (100 líneas)
  ├── mapping.py            (80 líneas)
  └── webhooks.py           (100 líneas)

Django Command:
  └── sync_with_glpi.py     (150 líneas)
```

**Estimado**: ~630 líneas

---

## **v0.5.0 — Advanced Features** ⏳ (Mes 2-3)

### Features:

```
⏳ Chat directo usuario ↔ técnico en web
⏳ Encuestas de satisfacción post-resolución
⏳ SLA tracking (Acuerdos de Nivel de Servicio)
⏳ Reportes automáticos por email
⏳ Integración con Outlook/Gmail
⏳ Mobile app (React Native)
⏳ Dark mode
```

---

## **v1.0.0 — IA + ML** ⏳ (Mes 3-4)

**Duración estimada**: 4-6 semanas  
**Dependencias**: v0.3.0 + v0.4.0 completo  
**Prioridad**: 🟢 MEDIA/BAJA

### Features:

```
⏳ IA para clasificar tickets automáticamente
⏳ Sugerencias de categoría en tiempo real
⏳ Predicción de tiempo de resolución
⏳ Routing automático a técnico especializado
⏳ Detección de tickets similares
⏳ Chatbot para preguntas frecuentes
⏳ Análisis de sentimiento del usuario
```

### Stack:

```
scikit-learn
tensorflow / pytorch
transformers (BERT, GPT)
fastapi (para modelo IA separado)
```

### Archivos:

```
ai/
  ├── text_classifier.py      (150 líneas)
  ├── time_predictor.py       (150 líneas)
  ├── routing_engine.py       (150 líneas)
  ├── similarity_search.py    (100 líneas)
  ├── sentiment_analyzer.py   (100 líneas)
  └── training/
      └── train_model.py      (200 líneas)
```

**Estimado**: ~850 líneas

---

## **v1.1.0 — Enterprise Features** ⏳ (Mes 5+)

### Features:

```
⏳ Multi-idioma (ES, EN, PT)
⏳ Integración con Active Directory/LDAP
⏳ Audit trail completo con regulaciones
⏳ Recuperación de desastres automática
⏳ Escalado automático (load balancing)
⏳ Marketplace de integraciones
⏳ API pública para partners
⏳ SSO (Single Sign-On)
```

---

## **ESTADO ACTUAL (HOY, 5 de abril)** 📊

```
Project Status v0.2.0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

v0.1.0 ██████████████████████████ 100% ✅
v0.2.0 ██████████████████████████ 100% ✅
v0.3.0 ░░░░░░░░░░░░░░░░░░░░░░░░░░  0% ⏳
v0.4.0 ░░░░░░░░░░░░░░░░░░░░░░░░░░  0% ⏳
v0.5.0 ░░░░░░░░░░░░░░░░░░░░░░░░░░  0% ⏳
v1.0.0 ░░░░░░░░░░░░░░░░░░░░░░░░░░  0% ⏳
v1.1.0 ░░░░░░░░░░░░░░░░░░░░░░░░░░  0% ⏳

Código escrito: ~2,280 líneas
Documentación: ~1,050 líneas
Total: ~3,330 líneas

Tiempo invertido: ~18 horas (estimado)
```

---

## **PRÓXIMOS PASOS INMEDIATOS** 🎯

### **Hoy — 5 de abril:**

```
✅ v0.2.0 código completado
✅ TESTING_GUIDE.md creado
✅ CHANGELOG.md creado
✅ ADMIN_GUIDE.md creado
✅ USER_GUIDE.md creado
✅ DEPLOYMENT_GUIDE.md creado
⏳ Testing manual de admin panel (TODO)
```

### **Esta semana:**

```
⏳ Ejecutar TESTING_GUIDE.md completamente
⏳ Reportar resultados
⏳ Corregir bugs si hay
⏳ Opcionalmente: Desplegar a Heroku
```

### **Próximas 2 semanas:**

```
⏳ Iniciar v0.3.0 Phase 3b (REST API)
⏳ Crear Django REST Framework endpoints
⏳ JWT authentication
⏳ Tests automatizados
```

### **Próximas 3 semanas:**

```
⏳ Fase 3c: React User Portal
⏳ Fase 3d: React Technician Dashboard
⏳ Integración Apollo/React Query
⏳ Testing e2e
```

---

## **ESTIMACIONES DE ESFUERZO** 🕐

| Versión | Duración | Complejidad | Dependencias |
|---------|----------|-------------|--------------|
| v0.1.0  | 1.5 days | ⭐⭐⭐ | Ninguna |
| v0.2.0  | 0.5 days | ⭐⭐⭐⭐ | v0.1.0 |
| v0.3.0  | 3 weeks | ⭐⭐⭐⭐⭐ | v0.2.0 |
| v0.4.0  | 3 weeks | ⭐⭐⭐⭐ | v0.3.0 |
| v0.5.0  | 2 weeks | ⭐⭐⭐ | v0.3.0 |
| v1.0.0  | 4 weeks | ⭐⭐⭐⭐⭐ | v0.3.0 + data |
| v1.1.0  | 3 weeks | ⭐⭐⭐⭐ | v1.0.0 |

**Total**: ~16-18 semanas (~4 meses) para v1.0.0 con equipo de 1 persona.

---

## **RECURSOS & DOCUMENTACIÓN** 📚

### **Por versión:**

| Versión | Docs |
|---------|------|
| v0.1.0 | CHANGELOG.md (v0.1.0 section) |
| v0.2.0 | TESTING_GUIDE.md, ADMIN_GUIDE.md, USER_GUIDE.md, CHANGELOG.md |
| v0.3.0 | API_DOCS.md (próximo), FRONTEND_SETUP.md (próximo) |
| v0.4.0 | GLPI_INTEGRATION.md (próximo) |
| v0.5.0 | FEATURES_GUIDE.md (próximo) |
| v1.0.0 | IA_MODEL_GUIDE.md (próximo) |
| v1.1.0 | ENTERPRISE_GUIDE.md (próximo) |

---

## **¿PREGUNTAS?** ❓

**¿Cuándo saldrá v0.3.0?**  
Depende de cuándo termines testing de v0.2.0. Estimado: en 2-3 semanas si todo está bien.

**¿Puedo saltarme alguna fase?**  
No recomendado. Cada fase depende de la anterior. Pero puedes paralelizar 3b/3c/3d.

**¿Cuál es la prioridad?**  
1. Completar v0.2.0 testing ✅
2. Desplegar a producción temprano (v0.3.0 con API)
3. React portals (3c, 3d) en paralelo
4. GLPI integration (v0.4.0) si lo necesitas
5. IA (v1.0.0) es bonus avanzado

**¿Necesito contratar más gente?**  
- Para v0.3.0: 1 persona (frontend React)
- Para v0.4.0+: 1 persona (integración/IA)
- Ideal: 2-3 personas en paralelo a partir de v0.3.0

---

## **CONTRIBUCIÓN ESPERADA PRÓXIMA SESIÓN** 🚀

User should:
1. ✅ Execute TESTING_GUIDE.md manually
2. ✅ Report test results (pass/fail for 15 test cases)
3. ✅ Fix any bugs found (if any)
4. ✅ Optionally: Deploy v0.2.0 to Heroku
5. ✅ Get ready to start v0.3.0 Phase 3b

---

**Last updated**: April 5, 2026  
**Version**: 0.2.0  
**Next milestone**: v0.3.0 Phase 3b (REST API)

🚀 **¡Adelante con la próxima fase!**
