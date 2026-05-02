# 📘 GUÍA DEL PANEL ADMIN PARA TÉCNICOS — TechDesk

**Bienvenido al panel de gestión de tickets de TechDesk.**

Este documento explica cómo gestionar tickets desde el panel web (sin abrir Telegram).

---

## **ACCESO AL PANEL** 🔐

### **URL:**
```
http://127.0.0.1:8000/admin/
```

### **Login:**
- **Usuario**: tu usuario admin
- **Contraseña**: tu contraseña

### **Después de iniciar sesión:**
1. En el lado izquierdo, verás el menú
2. Bajo la sección **"BOT"**, clickea **"Tickets"**
3. Verás la lista de todos los tickets

---

## **ENTENDIENDO LA LISTA DE TICKETS** 📋

### **La tabla muestra:**

| Columna | Significa |
|---------|-----------|
| **#** | Número único del ticket (ej: #1, #2) |
| **Título** | Asunto del problema |
| **Categoría** | Tipo de problema (Hardware, Software, Red, etc.) |
| **Prioridad** | 🟢 Baja / 🟡 Media / 🔴 Alta / 🔴🔴 Urgente |
| **Estado** | 🆕 Abierto / 📋 Asignado / ⚙️ En progreso / ✅ Cerrado |
| **Asignado a** | A qué técnico está asignado (vacío = sin asignar) |
| **Solicitante** | Quién reportó el problema |
| **Creado hace** | Cuánto tiempo pasó desde que se creó |

### **El color de "Creado hace":**
- 🔴 **Rojo**: menos de 1 hora (urgente!)
- 🟠 **Naranja**: menos de 24 horas
- ⚪ **Gris**: más de 1 día

---

## **FILTRAR TICKETS** 🔍

En la **derecha** de la pantalla hay filtros. Úsalos para encontrar rápidamente lo que buscas.

### **Por ESTADO:**
- Abierto: tickets sin asignar
- Asignado: asignados pero no en progreso
- En progreso: alguien está trabajando
- Cerrado: resueltos

**Uso común**: Filtra "Abierto" para ver qué necesita asignación.

### **Por PRIORIDAD:**
- Baja
- Media
- Alta
- Urgente

**Uso común**: Filtra "Urgente" para ver qué es crítico.

### **Por CATEGORÍA:**
- Hardware, Software, Red, Antivirus, Impresora, etc.

**Uso común**: Filtra tu especialidad (ej: si eres de redes, filtra "Red").

### **Por TÉCNICO:**
- Selecciona tu nombre para ver **"Mis tickets"**
- O selecciona otro técnico para ver sus tickets

**Uso común**: Selecciona tu nombre al iniciar sesión.

### **Por FECHA:**
- Selecciona rangos de fechas para tickets creados en ese período

---

## **BUSCAR UN TICKET ESPECÍFICO** 🔎

En la **parte superior**, hay un cuadro de búsqueda.

Puedes buscar por:
- **Título**: "monitor no funciona"
- **Usuario**: "juan" → todos los tickets de Juan
- **Descripción**: cualquier palabra del problema
- **Categoría**: "Hardware"

**Uso**: Escribe y presiona Enter o click en buscar.

---

## **GESTIONAR UN TICKET** ⚙️

### **Opción 1: Desde la lista (Rápido)**

**Selecciona 1 o más tickets:**
1. En la izquierda de cada ticket, hay un cuadradito (checkbox)
2. Clickea los cuadraditos de los tickets que quieres

**Ejecuta una acción:**
1. Abajo de la tabla, donde dice "Acción", selecciona lo que quieres hacer
2. Las opciones son:
   - **✋ Asignar a mí**: te asignas el ticket
   - **⚙️ Marcar como En progreso**: dices que ya estás trabajando
   - **✅ Marcar como Resuelto**: dices que terminaste

3. Click en el botón gris "Ejecutar"
4. Verás el mensaje de confirmación

**¿Qué pasa automáticamente?**
- El website se actualiza con el nuevo estado
- El usuario recibe una notificación en Telegram
- El cambio queda grabado en el historial

### **Opción 2: Desde la vista detallada (Completa)**

**Abre un ticket clickeando su número (#1, #2, etc.)**

Se abre una vista grande con toda la información:

#### **Secciones que verás:**

**📋 INFORMACIÓN DEL TICKET**
- Nombre del usuario que reportó
- Título del problema
- Descripción completa

**🏷️ CATEGORIZACIÓN**
- Categoría principal
- Subcategoría específica
- Ubicación/Edificio

**⚙️ GESTIÓN** ← Aquí cambias el estado
- **Prioridad**: baja/media/alta/urgente (puedes cambiar)
- **Estado**: abierto/asignado/en progreso/cerrado (puedes cambiar)
- **Asignado a**: quién trabaja en esto (puedes asignarlo)

**📅 FECHAS**
- Cuándo se creó
- Cuándo se actualizó por última vez

**💬 HISTORIAL DE MENSAJES** (click para expandir)
- Todos los mensajes que el usuario escribió al crear el ticket
- Útil para entender el problema en detalle

**🔄 CAMBIOS DE TICKETS** (scroll abajo)
- Registro de quién cambió qué y cuándo
- No se puede editar ni eliminar (es para auditoría)

**Ejemplo:**
```
Acción              Quién       Cuándo              Detalles
────────────────────────────────────────────────────
Asignado a técnico  Diego       2026-04-05 15:45   → usuario
Estado cambió       Diego       2026-04-05 16:00   Abierto → En progreso
```

---

## **FLUJO TÍPICO DE UN TÉCNICO** 📊

### **Scenario: Empiezas tu turno**

```
1. Abresoporte.universidad.edu.co/admin
2. Login con tu usuario
3. Voy a Tickets
4. Filtro por: Estado = "Abierto"
   → Veo tickets sin asignar
5. Veo un ticket de Hardware en Edificio SAPD
6. Checkbox en ese ticket
7. Acción: "✋ Asignar a mí"
8. Click "Ejecutar"
9. Estado cambia de "Abierto" a "Asignado"
10. Usuario recibe notificación: "Tu ticket fue asignado a Diego"
```

### **Scenario: Empiezas a trabajar**

```
1. Filtro por: Estado = "Asignado", Asignado a = "Mi nombre"
2. Veo mis tickets asignados
3. Selecciono 1 ticket
4. Acción: "⚙️ Marcar como En progreso"
5. Click "Ejecutar"
6. Estado cambia a "En progreso"
7. Usuario recibe: "Estamos trabajando en tu caso"
8. Voy al edificio a revisar el problema
```

### **Scenario: Terminé de resolver**

```
1. Volví a la oficina después de resolver
2. Busco el ticket por número
3. Selecciono: "✅ Marcar como Resuelto"
4. Click "Ejecutar"
5. Estado cambia a "Cerrado"
6. Usuario recibe: "✅ Tu ticket #1 fue RESUELTO en 2h 15m"
7. Historial grabado automáticamente con duración exacta
```

---

## **ESTADÍSTICAS RÁPIDAS** 📊

Aunque no hay dashboard visual aún (llegará en Fase 3d), puedes usar **filtros mencionalmente**:

**¿Cuántos tickets abiertos hay?**
→ Filtro: Estado = "Abierto" → cuenta los que ves

**¿Cuántos tickets urgentes sin asignar?**
→ Filtro: Prioridad = "Urgente" + Estado = "Abierto"

**¿Cuántos tickets resolvió otro técnico esta semana?**
→ Filtro: Asignado a = "[nombre técnico]" + Estado = "Cerrado" + Creado el = "esta semana"

---

## **NOTAS IMPORTANTES** ⚠️

### **Lo que SÍ puedes hacer:**
- ✅ Cambiar estado (Abierto → Progreso → Cerrado)
- ✅ Asignar tickets
- ✅ Ver toda la historio (mensajes + cambios)
- ✅ Filtrar y buscar
- ✅ Ver time elapsed desde creación

### **Lo que NO puedes hacer:**
- ❌ Crear tickets manualmente (se crean desde bot)
- ❌ Eliminar tickets (para auditoría)
- ❌ Editar descripción original (está protegida)
- ❌ Borrar mensajes del usuario

**¿Por qué?** Seguridad y compliance. Toda acción queda grabada.

---

## **NOTIFICACIONES AUTOMÁTICAS PARA EL USUARIO** 📱

Cuando haces una acción, el usuario recibe automáticamente en Telegram:

**Cuando le asignas:**
```
🔔 Nuevo Ticket Asignado

#1 - Hardware - Instalación PC

Solicitante: Juan Pérez
Categoría: Hardware
Prioridad: Alta
Ubicación: Edificio SAPD

Descripción:
Mi monitor no funciona desde esta mañana.
```

**Cuando marcas "En progreso":**
```
📌 Actualización de tu Ticket #1

Tu ticket #1 está siendo procesado.
⏳ Nuestro equipo está trabajando en la solución.

Categoría: Hardware
```

**Cuando resuelves:**
```
📌 Actualización de tu Ticket #1

✅ ¡Tu ticket #1 ha sido RESUELTO!

Categoría: Hardware
Tiempo de resolución: 2h 15m

Si tienes más preguntas, usa /start para crear un nuevo ticket.
```

---

## **TIPS PARA TRABAJAR EFICIENTEMENTE** 💡

1. **Filtra por tu nombre** cada mañana para ver "Mis tickets"
2. **Ordena por "Creado hace"** para atender los más antiguos primero
3. **Búsqueda rápida** si el usuario te llama por teléfono (busca su nombre)
4. **Expande "Historial de Mensajes"** para entender completamente el problema
5. **Cambios de Tickets** es tu auditoría: alguien revisor verificará que todo sea correcto

---

## **PREGUNTAS FRECUENTES** ❓

### **P: ¿Dónde creo un nuevo ticket?**
R: No desde aquí. El usuario lo crea en Telegram con `/start` o pronto en el portal web.

### **P: ¿Cómo exporto a GLPI?**
R: Viene en Fase 3b/c. Por ahora los tickets están guardados en la BD.

### **P: ¿Puede otro técnico ver mis cambios?**
R: Sí, en el historial "Cambios de Tickets" ve quién hizo qué y cuándo.

### **P: ¿Qué pasa si me equivoco y cambio el estado?**
R: El error quedará grabado en el historial. Es mejor dejar un ticket en estado correcto desde el inicio.

### **P: ¿El usuario ve cuando cambio el estado?**
R: Sí, recibe una notificación automática en Telegram.

### **P: ¿Puedo agregar notas internas?**
R: No aún (llegará pronto). Por ahora solo cambios de estado.

---

## **PRÓXIMAS MEJORAS** 🔮

Muy pronto tendrás:
- 🎯 Dashboard visual con Kanban (arrastrar tickets entre columnas)
- 📝 Notas internas (solo visibles para técnicos)
- 📊 Estadísticas: tickets por técnico, tiempo promedio resolución, etc.
- 💬 Chat directo con usuarios
- 📤 Exportar a GLPI con 1 click

---

**Preguntas o problemas?** 📞  
Contacta al administrador del sistema.

---

**Última actualización**: 5 de abril de 2026  
**Versión**: 1.0  
**Panel Admin**: TechDesk v0.2.0
