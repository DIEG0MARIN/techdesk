# 🧪 GUÍA PARA PROBAR EL NUEVO FLUJO CHATPORTAL

## 📋 Checklist de Prueba

### Paso 1: Usuario prueba diciendo "Hola"
```
Abre: http://localhost:5174
Login: juan / 123456

Veras inicialmente un saludo introductorio.
Luego escribe: "hola"

ESPERADO:
✅ Bot responde: "¡Hola juan! 👋 Me alegra verte por aquí."
✅ Pide descripción del problema
✅ Espera tu siguiente mensaje
```

### Paso 2: Usuario describe su problema
```
Escribe: "Mi impresora no funciona, necesito imprimir reportes"

ESPERADO:
✅ Bot guarda el problema
✅ Muestra selector de sedes con botones:
   - SAPD
   - MRP
   - Jorge Ruiz
   - Roberto Jaramillo
   - Eduardo Palacios
   - Edgar Muñoz
   - Ciencias Básicas
   - Acceso Remoto
   - Otro

✅ Cada botón es clickeable con emojis
```

### Paso 3: Usuario selecciona una sede
```
Haz click en cualquier sede, por ejemplo: "SAPD"

ESPERADO:
✅ Aparece tu mensaje como: "🏢 SAPD"
✅ Bot responde:
   "⏳ **Tu ticket #[ID] ha sido registrado.**
    🔔 Estamos contactando a uno de nuestros técnicos especializados.
    En breve te pondremos en contacto..."
✅ Input sigue habilitado para escribir mientras espera
```

### Paso 4: Usuario escribe mientras espera (Opcional)
```
Escribe: "¿Cuánto va a tardar?"

ESPERADO:
✅ Mensaje se envía al ticket
✅ Poll actualiza cada 3 segundos buscando respuesta de técnico
✅ Si escribe saludo ("hola"), muestra: 
   "⏳ Estamos contactando un técnico para ti, por favor regálanos un momento"
```

### Paso 5: Técnico responde (Simulación en otra ventana)
```
Abre otra ventana/pestaña:
Login como técnico:
- Username: soporte
- Password: soporte123

Ve al TechnicianDashboard o busca el ticket que creó juan
Responde con: "Hola Juan, voy a revisar tu impresora ahora"

ESPERADO:
✅ Poll detecta mensaje de técnico en 3 segundos
✅ Mensaje aparece en verde: "🔧 Técnico: Hola Juan..."
✅ isAwaitingTechnician se pone FALSE
✅ Usuario puede responder normalmente (ya no es "estamos contactando")
```

### Paso 6: Chat normal bidireccional
```
Usuario escribe: "Gracias, estoy en mi escritorio"
Técnico responde: "Perfecto, voy para allá"
Usuario ve respuesta: "Perfecto, voy para allá"

ESPERADO:
✅ Chat funciona normalmente
✅ Sin mensajes de "espera"
✅ Ambos pueden escribir
✅ Polling funciona correctamente
```

---

## 🐛 Qué te puede faltar arreglarse

Si algo no funciona, revisa:

1. **Frontend cambios no se reflejan:**
   - Borra cache del navegador (Ctrl+Shift+Delete)
   - Recarga la página (F5)
   - Revisa Console (F12) por errores

2. **LocationSelector no aparece:**
   - Verifica que LocationSelector.jsx exista
   - Verifica el import en ChatPortal.jsx
   - Busca errores en F12 Console

3. **Técnico no puede responder:**
   - Verifica que usuario 'soporte' existe (staff=true)
   - Revisa que el ticket tiene el ID correcto
   - Busca errores en F12 Console

4. **Polling no actualiza:**
   - Abre F12 Console
   - Busca errores
   - Verifica que token está válido

---

## 📝 Resumen de Cambios

### Nuevo flujo de états:
```
greeting 
  ↓ (usuario escribe)
waiting_description
  ├─ Si es saludo → responde + pide problema
  └─ Si es problema → guarda + mostrar sedes
      ↓ (usuario selecciona sede)
  awaiting_location → crea ticket
      ↓
  ticket_chat + isAwaitingTechnician=true
      ├─ Usuario espera (poll cada 3s)
      ├─ Si técnico responde → isAwaitingTechnician=false
      └─ Chat normal
```

### New Components:
- **LocationSelector.jsx** - Selector de sedes

### Removed Components:
- **ClassificationCard.jsx** - Ya no se usa
- **ConfirmTicket.jsx** - Ya no se usa

### Improved:
- **Polling** - De 5s a 3s
- **Messages** - Más amigables y contextualizados
- **Detection** - Detecta saludos automáticamente

---

## 🎯 TEST RÁPIDO (Sin navegador):

```python
python test_bidirectional_flow.py
```

Este test simula exactamente lo que acabo de describir:
1. Juan crea ticket
2. Soporte (técnico) responde
3. Juan ve respuesta
4. Ambos chatean

---

¡A probar en el navegador! 🚀
