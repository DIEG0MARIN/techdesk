# CHANGELOG — TechDesk

Historial de versiones y cambios implementados.

---

## **v0.2.0 — 5 de abril de 2026 — Fase 2 + 3a COMPLETA** 🚀

### 🎯 Hito: Django Admin Profesional para Técnicos

#### **Nuevos Modelos**
- ✅ `TicketUpdate`: Auditoría completa de cambios en tickets
  - Registra: quién cambió, qué cambió, cuándo
  - No se puede eliminar (seguridad)
  - Visible en historial de cada ticket

#### **Mejoras a Admin Django**
- ✅ Vista de Tickets **completamente rediseñada**:
  - Filtros avanzados: estado, prioridad, categoría, técnico, fecha
  - Búsqueda por título, descripción, usuario, categoría
  - Columnas con emojis y colores inteligentes
  - Muestra time elapsed desde creación
  - Indicador visual de asignación

- ✅ Acciones personalizadas:
  - **Asignar a mí**: asigna ticket + cambia estado + notifica usuario
  - **Marcar como En progreso**: estado actualizado + notificación usuario
  - **Marcar como Resuelto**: con duración total + notificación usuario

- ✅ Vista detallada de ticket:
  - Información completa del solicitante
  - Descripción y categorización completa
  - **Historial de mensajes embebido**: ve todo lo que el usuario escribió
  - **Historial de cambios**: quién hizo qué y cuándo (TicketUpdate inlines)
  - Read-only fields protegidos (no se puede editar lo original)

- ✅ Sistema de notificaciones automáticas:
  - `notify_user_about_status_change()`: notifica usuario cuando técnico actúa
  - `notify_technician_assignment()`: notifica técnico cuando se le asigna ticket
  - Integrado con bot Telegram (mensajes automáticos)

- ✅ Mejoras a otros modelos:
  - **TelegramUserAdmin**: display mejorado, rol destacado, búsqueda
  - **ConversationAdmin**: filtros, status con colores
  - **MessageAdmin**: preview de mensajes, no permite agregar manuales (solo bot)
  - **TicketUpdateAdmin**: historial completo de auditoría

#### **Migraciones**
- `0003_ticketupdate.py`: Nuevo modelo TicketUpdate creado y aplicado

#### **Cambios en Archivos**
- `bot/models.py`: +60 líneas (nuevo modelo TicketUpdate)
- `bot/admin.py`: **+450 líneas** (completamente reescrito, profesional)
- `bot/handlers.py`: +50 líneas (nuevas funciones de notificación)

#### **Funcionalidades Clave**
```python
# Acciones automáticas:
- Cuando técnico dice "Asignar a mí"
  → Estado: open → assigned
  → Usuario: notificado por Telegram
  → Historial: registrado

- Cuando técnico dice "En progreso"
  → Estado: open/assigned → in_progress
  → Usuario: notificado por Telegram
  → Historial: registrado

- Cuando técnico dice "Resuelto"
  → Estado: * → closed
  → Usuario: notificado con duración total
  → Historial: registrado con tiempo exacto
```

#### **Seguridad & Auditoría**
- ✅ No se puede crear tickets desde admin (previene errores)
- ✅ No se puede eliminar tickets (auditoría importante)
- ✅ Cambios protegidos: no se pueden editar datos originales
- ✅ Historial completo inmutable

---

## **v0.1.0 — 5 de abril de 2026 — Fase 1 + 2 COMPLETA** ✅

### 🎯 Hito: Bot Conversacional + Webhook

#### **Arquitectura Implementada**
```
Usuario Telegram → Bot (/start) → Flujo 5 pasos → Ticket en BD
```

#### **Componentes**
- ✅ Bot conversacional con flujo paso a paso:
  1. Seleccionar categoría (13 opciones)
  2. Seleccionar subcategoría (~85 opciones)
  3. Seleccionar sede/ubicación (8 sedes)
  4. Descripción libre del problema
  5. Seleccionar prioridad (4 niveles)
  6. Confirmación y creación de ticket

- ✅ Sistema de persistencia de estado:
  - `Conversation.flow_state` rastrea en qué paso está
  - `temp_*` campos guardan datos während construcción
  - Limpieza automática después de crear ticket

- ✅ Modelos de BD:
  - `TelegramUser`: usuarios del bot
  - `Conversation`: conversaciones por estado y flujo
  - `Message`: historial de mensajes
  - `Ticket`: tickets creados

- ✅ Webhook via ngrok:
  - CSRF exempt
  - Manejo de mensajes y callbacks
  - Logging de errores

- ✅ Exportación a GLPI:
  - CSV con 13 campos compatibles
  - JSON con metadatos
  - Formato batch para importación masiva

#### **Archivos Creados**
- `bot/constants.py`: Catálogo escalable (categorías, subcategorías, sedes, prioridades)
- `bot/export_utils.py`: Exportación a GLPI
- `bot/management/commands/export_tickets.py`: Management command

#### **Cambios en Archivos**
- `bot/models.py`: +50 líneas (nuevos campos en Conversation)
- `bot/handlers.py`: Completamente reescrito (~450 líneas)
- `README.md`: Completamente documentado (~300 líneas)

---

## **Roadmap Futuro**

### **v0.3.0 — Fase 3b: API REST Django** 📆 Próxima
- [ ] Django REST Framework + Simple JWT
- [ ] Endpoints: /api/auth/, /api/tickets/, /api/users/
- [ ] Serializers y ViewSets
- [ ] Autenticación JWT
- [ ] Permisos (usuario → sus tickets, técnico → todos)

### **v0.4.0 — Fase 3c: Portal Usuario React**
- [ ] Interfaz usuario login + dashboard
- [ ] Crear tickets via formulario web
- [ ] Ver estado y historial
- [ ] Notificaciones Telegram push

### **v0.5.0 — Fase 3d: Panel Técnico React**
- [ ] Interfaz técnico login + Kanban
- [ ] Asignar y cambiar estado
- [ ] Exportar a GLPI
- [ ] Estadísticas y métricas

### **v1.0.0 — Fase 4: Integración GLPI**
- [ ] API REST GLPI
- [ ] Crear tickets automáticamente en GLPI

### **v1.1.0 — Fase 5: IA**
- [ ] Clasificación automática basada en IA
- [ ] Sugerencias de categoría/prioridad

---

## **Resumen de Cambios Acumulados**

| Componente | Estado | Líneas | Cambios |
|-----------|--------|--------|---------|
| Models | ✅ | +110 | 2 nuevos modelos + campos |
| Admin | ✅ | +450 | Completamente rediseñado |
| Handlers | ✅ | +50 | Notificaciones automáticas |
| Views | ✅ | +30 | Logging mejorado |
| Constants | ✅ | 300 | Catálogo escalable |
| Export Utils | ✅ | 350 | GLPI compatibles |
| Migrations | ✅ | 3 | Aplicadas a SQLite |
| Documentación | ✅ | 800+ | README + CHANGELOG + Guías |
| **TOTAL** | | **~2,000+** | **Arquitectura profesional lista** |

---

## **Cómo Usar Este Documento**

- 📌 **Para desarrolladores**: Ver qué cambió y dónde
- 📌 **Para técnicos**: Ref a v0.2.0 → panel admin con acciones
- 📌 **Para usuarios**: No ven nada (todo en backend)

---

**Última actualización**: 5 de abril de 2026, 18:00  
**Próxima**: Fase 3b — API REST Django
