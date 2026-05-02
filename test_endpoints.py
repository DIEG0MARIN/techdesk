#!/usr/bin/env python
"""
📋 Script de test para verificar endpoints de la API
Prueba: Login, crear ticket, enviar mensajes, clasificación
"""

import requests
import json

BASE_URL = "http://localhost:8000/api"
HEADERS = {"Content-Type": "application/json"}

print("=" * 70)
print("🧪 TESTING TECHDESK API ENDPOINTS")
print("=" * 70)

# Test 1: Login
print("\n✅ TEST 1: LOGIN")
print("-" * 70)
login_data = {
    "username": "juan",
    "password": "123456"
}
try:
    response = requests.post(f"{BASE_URL}/auth/login/", json=login_data, headers=HEADERS)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        access_token = data.get('access')
        refresh_token = data.get('refresh')
        user = data.get('user')
        print(f"✅ Login exitoso")
        print(f"   Usuario: {user.get('username')}")
        print(f"   Email: {user.get('email')}")
        print(f"   Access Token: {access_token[:30]}...")
    else:
        print(f"❌ Error: {response.json()}")
        exit(1)
except Exception as e:
    print(f"❌ Excepción: {e}")
    exit(1)

# Test 2: Clasificación
print("\n✅ TEST 2: CLASIFICACIÓN")
print("-" * 70)
classify_data = {"texto": "No funciona la impresora de la oficina"}
headers_auth = HEADERS.copy()
headers_auth["Authorization"] = f"Bearer {access_token}"

try:
    response = requests.post(f"{BASE_URL}/classify/", json=classify_data, headers=headers_auth)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Clasificación exitosa")
        print(f"   Categoría: {data.get('categoria_display')}")
        print(f"   Subcategoría: {data.get('subcategoria')}")
        print(f"   Prioridad: {data.get('prioridad_display')}")
        print(f"   Confianza: {data.get('confianza', 0):.0%}")
    else:
        print(f"❌ Error: {response.json()}")
except Exception as e:
    print(f"❌ Excepción: {e}")

# Test 3: Crear Ticket
print("\n✅ TEST 3: CREAR TICKET")
print("-" * 70)
ticket_data = {
    "title": "Impresora no funciona",
    "description": "No funciona la impresora de la oficina",
    "category": "Otro",
    "priority": "medium"
}

try:
    response = requests.post(f"{BASE_URL}/tickets/", json=ticket_data, headers=headers_auth)
    print(f"Status: {response.status_code}")
    if response.status_code in [200, 201]:
        ticket = response.json()
        ticket_id = ticket.get('id')
        print(f"✅ Ticket creado exitosamente")
        print(f"   ID: #{ticket_id}")
        print(f"   Status: {ticket.get('status')}")
        print(f"   Creado: {ticket.get('created_at')}")
    else:
        print(f"❌ Error {response.status_code}: {response.json()}")
        exit(1)
except Exception as e:
    print(f"❌ Excepción: {e}")
    exit(1)

# Test 4: Obtener mensajes del ticket
print("\n✅ TEST 4: OBTENER MENSAJES DEL TICKET")
print("-" * 70)
try:
    response = requests.get(f"{BASE_URL}/tickets/{ticket_id}/messages/", headers=headers_auth)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        messages = response.json()
        print(f"✅ Mensajes obtenidos")
        print(f"   Total: {len(messages)} mensajes")
        for msg in messages:
            print(f"   - {msg.get('sender_display')}: {msg.get('text')[:50]}...")
    else:
        print(f"❌ Error: {response.json()}")
except Exception as e:
    print(f"❌ Excepción: {e}")

# Test 5: Enviar mensaje al ticket
print("\n✅ TEST 5: ENVIAR MENSAJE AL TICKET")
print("-" * 70)
message_data = {"text": "¿Puedo ayudar con la impresora?"}

try:
    response = requests.post(f"{BASE_URL}/tickets/{ticket_id}/messages/", json=message_data, headers=headers_auth)
    print(f"Status: {response.status_code}")
    if response.status_code in [200, 201]:
        msg = response.json()
        print(f"✅ Mensaje enviado")
        print(f"   ID: {msg.get('id')}")
        print(f"   Creado: {msg.get('created_at')}")
    else:
        print(f"❌ Error: {response.json()}")
except Exception as e:
    print(f"❌ Excepción: {e}")

print("\n" + "=" * 70)
print("✅ TODOS LOS TESTS COMPLETADOS")
print("=" * 70)
