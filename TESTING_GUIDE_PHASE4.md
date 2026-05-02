# 📋 Guía de Testing - Phase 4: Interfaz Reorganizada

## Usuarios Creados ✅
```
👤 Usuario Final:    juan / 123456  (is_staff=false)
🔧 Técnico:         soporte / 123456 (is_staff=true)
```

## Interfaz por Rol

### Para Usuarios Finales (`juan`)
**Pantalla Principal: UserDashboard**
- ✅ Chat principal a la izquierda (conversación)
- ✅ Sidebar derecha con "Mis Tickets"
  - ID, Título, Estado, Fecha
  - Filtros: Todos | Abiertos | En progreso | Cerrados
  - Auto-actualiza cada 10s
- ✅ Input siempre disponible para escribir
- ✅ Botón "Salir" en header

**Flujo de Uso:**
1. Login como `juan` → Va a UserDashboard
2. Ve el chat en el centro
3. Escribe un problema → Bot clasifica
4. Confirma → Ticket creado
5. Chat continúa (ticket_chat mode)
6. Sidebar muestra ticket en lista
7. Pueden hacer click en tickets para verlos

### Para Técnicos/Admin (`soporte`)
**Pantalla Principal: TechnicianDashboard MEJORADO**
- ✅ Panel de estadísticas en tiempo real (5 tarjetas):
  - 📊 Total de tickets
  - 🆕 Abiertos (rojo)
  - ⚙️ En progreso (azul)
  - ✅ Cerrados (verde)
  - 📌 Mis tickets asignados (naranja)
- ✅ Buscador por #ID, título, descripción
- ✅ Filtros: Todos | Abiertos | Asignados | En progreso
- ✅ Cola de tickets con:
  - Badge de estado (color + icon)
  - Título + descripción
  - Usuario, categoría, tiempo
  - Prioridad visual
  - Técnico asignado (si aplica)
- ✅ Click → TechnicianTicketView

**Características TechnicianTicketView:**
- Split-pane: Chat | Detalles
- Chat: Historia + input en tiempo real
- Detalles: Info usuario, estado, prioridad, categoría
- Auto-assign al responder (sender=technician)
- Cambiar estado desde dropdown + guardar

## Flujo de Testing Completo

### Escenario 1: Crear Ticket y Responder

**Paso 1: Usuario crea ticket**
```
1. Abre navegador privado (ventana 1)
2. Accede http://localhost:5174
3. Login: juan / 123456
4. Ve UserDashboard (chat + sidebar vacío)
5. Escribe en chat: "No funciona la impresora del tercer piso"
6. Bot clasifica automáticamente
7. Usuario confirma → Ticket creado
8. Chat continúa
9. Sidebar muestra ticket #X
```

**Paso 2: Técnico responde**
```
1. Abre medio privado/otra ventana (ventana 2)
2. Accede http://localhost:5174
3. Login: soporte / 123456
4. Ve TechnicianDashboard
5. Ve stats: 1 Total, 1 Abierto, 0 En progreso
6. Busca ticket #X en la lista
7. Click en ticket → TechnicianTicketView
8. Lee descripción en detalles
9. Escribe respuesta: "Vamos a revisar la impresora"
10. Click "Enviar"
11. Tech auto-asignado al ticket
```

**Paso 3: Usuario ve respuesta**
```
1. En ventana 1 de usuario
2. Chat se actualiza (cada 5s polling)
3. Ve mensaje en VERDE de María Soporte
4. Puede responder nuevamente
5. Sidebar muestra ticket ahora "Asignado" o "En progreso"
```

### Escenario 2: Status & Estadísticas

**Paso 1: Cambiar estado del ticket**
```
1. Tech en TechnicianTicketView
2. Lado derecho: dropdown de estado
3. Selecciona "En progreso" → click "Guardar"
4. Estado se actualiza en BD
```

**Paso 2: Ver actualización en stats**
```
1. Tech regresa a Dashboard
2. Stats actualizan:
   - En progreso: +1
   - Abiertos: -1
   - Mis tickets: +1 (si está asignado a él)
```

**Paso 3: Cierre de ticket**
```
1. Tech abre ticket nuevamente
2. Cambia estado a "Cerrado"
3. Stats: Cerrados +1, En progreso -1
```

## URLs Principales
```
http://localhost:5174            → Login/Home
http://localhost:8000/api/       → API base
http://localhost:8000/admin      → Django admin (con usuario admin)
```

## Checklist de Validación

### UserDashboard (Usuario)
- [ ] Login redirige a UserDashboard (no home genérico)
- [ ] Chat visible y funcional a la izquierda
- [ ] Sidebar con tickets a la derecha
- [ ] Filtros funcionan (all, open, in_progress, closed)
- [ ] Refresh button actualiza lista
- [ ] Logo/branding consistente
- [ ] Responsive en móvil

### TechnicianDashboard (Tech)
- [ ] Login redirige a TechnicianDashboard
- [ ] Stats panel visible con 5 tarjetas
- [ ] Números en stats son correctos
- [ ] Buscador filtra por ID/título
- [ ] Filtros state funcionan
- [ ] Ticket items son clickeables
- [ ] Sorting correcto (abiertos primero)

### Bidirectional Chat
- [ ] Usuario escribe → ticket se crea
- [ ] Técnico ve ticket en dashboard
- [ ] Técnico abre y responde
- [ ] Usuario ve respuesta en 5s (polling)
- [ ] Usuario puede responder
- [ ] Tech ve respuesta en 3s (su polling)

### Permisos & Estado
- [ ] Usuario no ve TechnicianDashboard
- [ ] Tech no ve UserDashboard
- [ ] Tech auto-assign al responder
- [ ] Status changes persisten
- [ ] Logout limpia sessión

## Notas Técnicas

### Polling Intervals
- UserDashboard sidebar: 10s
- ChatPortal messages: 5s (user), 3s (tech)
- TechnicianDashboard: 5s

### Data Flow
```
User Input → ChatPortal classifies
        ↓
    Fallback creates ticket
        ↓
    Stage = 'ticket_chat'
        ↓
    Polling /api/tickets/{id}/messages/
        ↓
    Tech sees in dashboard
        ↓
    Tech clicks → TechnicianTicketView
        ↓
    Tech responds → POST /api/tickets/{id}/messages/
        ↓
    Auto-assign + status update
        ↓
    User polling sees green message
```

## Troubleshooting

**Si ves 401 Unauthorized:**
- Verificar localStorage tiene access_token y refresh_token
- Intentar logout y login nuevamente
- Verificar token no expiró

**Si sidebar no muestra tickets:**
- Abrir console (F12 → Network)
- Verificar GET /api/tickets/ retorna 200
- Revisar JSON estructura matches expected format

**Si stats no actualizan:**
- Esperar 5 segundos (polling interval)
- Refrescar manualmente
- Verificar JS console no tiene errores

**Si chat no se actualiza:**
- Revisar useEffect de polling en ChatPortal
- Verificar tickets/{id}/messages/ endpoint exists
- Posible issue: token refresh en mitad

## Siguientes Pasos
- [ ] Testing completo del flujo
- [ ] Validar responsive design
- [ ] Optimizar polling intervals según load
- [ ] Agregar notificaciones (opcional)
- [ ] Persistencia de preferencias de filtros
