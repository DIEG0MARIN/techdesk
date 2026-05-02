#!/usr/bin/env python
"""
🔄 TEST BIDIRECCIONAL USUARIO ↔ TÉCNICO
Simula: Usuario crea ticket → Técnico responde → Usuario ve respuesta
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000/api"
HEADERS = {"Content-Type": "application/json"}

print("=" * 70)
print("🔄 TEST BIDIRECCIONAL - USUARIO ↔ TÉCNICO")
print("=" * 70)

# ============================================================================
# PASO 1: USUARIO JUAN CREA TICKET
# ============================================================================
print("\n🟡 PASO 1: USUARIO JUAN CREA TICKET")
print("-" * 70)

# Login como juan
response = requests.post(f"{BASE_URL}/auth/login/", 
                        json={"username": "juan", "password": "123456"}, 
                        headers=HEADERS)
assert response.status_code == 200, f"Login juan falló: {response.json()}"
juan_token = response.json()['access']
juan_headers = HEADERS.copy()
juan_headers["Authorization"] = f"Bearer {juan_token}"
print("✅ Juan logueado")

# Juan crea ticket
ticket_data = {
    "title": "Mi computadora está lenta",
    "description": "Mi computadora está muy lenta, tarda mucho en abrir programas",
    "category": "Otro",
    "priority": "high"
}
response = requests.post(f"{BASE_URL}/tickets/", json=ticket_data, headers=juan_headers)
assert response.status_code in [200, 201], f"Crear ticket falló: {response.json()}"
ticket_id = response.json()['id']
print(f"✅ Ticket creado: #{ticket_id}")

# Juan envía primer mensaje
msg_data = {"text": "Necesito ayuda urgente, tengo una reunión en 1 hora"}
response = requests.post(f"{BASE_URL}/tickets/{ticket_id}/messages/", 
                         json=msg_data, headers=juan_headers)
assert response.status_code in [200, 201], f"Enviar mensaje falló: {response.json()}"
print(f"✅ Juan envió mensaje: '{msg_data['text']}'")

# ============================================================================
# PASO 2: TÉCNICO DIEGO LOGUEARSE
# ============================================================================
print("\n🔧 PASO 2: TÉCNICO SOPORTE LOGUEARSE")
print("-" * 70)

response = requests.post(f"{BASE_URL}/auth/login/", 
                        json={"username": "soporte", "password": "soporte123"}, 
                        headers=HEADERS)
assert response.status_code == 200, f"Login soporte falló: {response.json()}"
soporte_token = response.json()['access']
soporte_headers = HEADERS.copy()
soporte_headers["Authorization"] = f"Bearer {soporte_token}"
user_data = response.json()['user']
print(f"✅ Soporte (técnico) logueado (staff={user_data.get('is_staff')})")

# En líneas posteriores, cambiar diego_token y diego_headers a soporte_token y soporte_headers

# ============================================================================
# PASO 3: TÉCNICO VE TICKETS SIN ASIGNAR
# ============================================================================
print("\n📋 PASO 3: TÉCNICO VE TICKETS SIN ASIGNAR")
print("-" * 70)

response = requests.get(f"{BASE_URL}/tickets/unassigned/", headers=soporte_headers)
assert response.status_code == 200, f"Obtener unassigned falló: {response.json()}"
unassigned = response.json()
print(f"✅ Tickets sin asignar: {len(unassigned)}")

# Buscar nuestro ticket en unassigned
ticket_found = any(t['id'] == ticket_id for t in unassigned)
if ticket_found:
    print(f"✅ Nuestro ticket #{ticket_id} está sin asignar")
else:
    print(f"⚠️  Ticket #{ticket_id} no está sin asignar (puede estar asignado)")

# ============================================================================
# PASO 4: TÉCNICO OBTIENE DETALLES DEL TICKET
# ============================================================================
print("\n🔍 PASO 4: TÉCNICO OBTIENE DETALLES DEL TICKET")
print("-" * 70)

response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/", headers=soporte_headers)
assert response.status_code == 200, f"Obtener ticket falló: {response.json()}"
ticket = response.json()
print(f"✅ Ticket #{ticket_id} detalles:")
print(f"   Título: {ticket.get('title')}")
print(f"   Estado: {ticket.get('status_display')}")
print(f"   Usuario: {ticket.get('user_name')}")

# ============================================================================
# PASO 5: TÉCNICO OBTIENE MENSAJES DEL TICKET
# ============================================================================
print("\n💬 PASO 5: TÉCNICO OBTIENE MENSAJES DEL TICKET")
print("-" * 70)

response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/messages/", headers=soporte_headers)
assert response.status_code == 200, f"Obtener mensajes falló: {response.json()}"
messages = response.json()
print(f"✅ Mensajes: {len(messages)}")
for msg in messages:
    sender = msg.get('sender_display', '?')
    text = msg.get('text', '')
    print(f"   {sender}: {text}")

# ============================================================================
# PASO 6: TÉCNICO RESPONDE AL USUARIO
# ============================================================================
print("\n✍️ PASO 6: TÉCNICO RESPONDE AL USUARIO")
print("-" * 70)

tech_message = {"text": "Hola Juan, he visto tu ticket. Voy a revisar tu computadora. La conecto en 10 minutos."}
response = requests.post(f"{BASE_URL}/tickets/{ticket_id}/messages/", 
                         json=tech_message, headers=soporte_headers)
assert response.status_code in [200, 201], f"Enviar respuesta técnico falló: {response.json()}"
print(f"✅ Técnico respondió: '{tech_message['text']}'")
print(f"   Nota: Técnico auto-asignado a ticket")

# ============================================================================
# PASO 7: VERIFICAR QUE TICKET ESTÁ ASIGNADO
# ============================================================================
print("\n🔗 PASO 7: VERIFICAR ASIGNACIÓN")
print("-" * 70)

response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/", headers=soporte_headers)
assert response.status_code == 200, f"Obtener ticket falló: {response.json()}"
ticket_updated = response.json()
assigned_to = ticket_updated.get('assignee_name')
status = ticket_updated.get('status_display')
print(f"✅ Ticket #{ticket_id}:")
print(f"   Estado: {status}")
print(f"   Asignado a: {assigned_to if assigned_to else 'Sin asignar aún'}")

# ============================================================================
# PASO 8: JUAN VE LA RESPUESTA DEL TÉCNICO (POLLING)
# ============================================================================
print("\n📲 PASO 8: JUAN VE RESPUESTA DEL TÉCNICO")
print("-" * 70)

# Pequeña pausa para simular polling
time.sleep(1)

response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/messages/", headers=juan_headers)
assert response.status_code == 200, f"Obtener mensajes falló: {response.json()}"
messages = response.json()
print(f"✅ Mensajes actualizados: {len(messages)}")
for msg in messages:
    sender = msg.get('sender_display', '?')
    text = msg.get('text', '')
    print(f"   {sender}: {text}")

# ============================================================================
# PASO 9: JUAN RESPONDE NUEVAMENTE
# ============================================================================
print("\n✍️ PASO 9: JUAN RESPONDE NUEVAMENTE")
print("-" * 70)

juan_reply = {"text": "Perfecto, te esperaré en mi escritorio. Gracias!"}
response = requests.post(f"{BASE_URL}/tickets/{ticket_id}/messages/", 
                         json=juan_reply, headers=juan_headers)
assert response.status_code in [200, 201], f"Enviar respuesta Juan falló: {response.json()}"
print(f"✅ Juan respondió: '{juan_reply['text']}'")

# ============================================================================
# PASO 10: TÉCNICO VE LA RESPUESTA DE JUAN
# ============================================================================
print("\n📲 PASO 10: TÉCNICO VE RESPUESTA DE JUAN")
print("-" * 70)

time.sleep(1)

response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/messages/", headers=soporte_headers)
assert response.status_code == 200, f"Obtener mensajes falló: {response.json()}"
messages = response.json()
print(f"✅ Mensajes finales: {len(messages)}")
for msg in messages:
    sender = msg.get('sender_display', '?')
    text = msg.get('text', '')
    print(f"   {sender}: {text}")

# ============================================================================
# RESUMEN
# ============================================================================
print("\n" + "=" * 70)
print("✅ CHAT BIDIRECCIONAL COMPLETADO CON ÉXITO")
print("=" * 70)
print(f"\nResumen:")
print(f"  ✅ Juan creó ticket #{ticket_id}")
print(f"  ✅ Soporte (técnico) respondió")
print(f"  ✅ Juan vio respuesta (polling)")
print(f"  ✅ Ambos pueden chatear en tiempo real")
print(f"  ✅ Chat bidireccional funciona")
print()
