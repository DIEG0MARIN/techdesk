#!/usr/bin/env python
"""Debug técnico enviando mensaje"""

import requests

BASE_URL = "http://localhost:8000/api"
HEADERS = {"Content-Type": "application/json"}

# Login como soporte
response = requests.post(f"{BASE_URL}/auth/login/", 
                        json={"username": "soporte", "password": "soporte123"}, 
                        headers=HEADERS)
soporte_token = response.json()['access']
headers_auth = HEADERS.copy()
headers_auth["Authorization"] = f"Bearer {soporte_token}"

# Crear ticket como usuario Juan
response = requests.post(f"{BASE_URL}/auth/login/", 
                        json={"username": "juan", "password": "123456"}, 
                        headers=HEADERS)
juan_token = response.json()['access']
juan_headers = HEADERS.copy()
juan_headers["Authorization"] = f"Bearer {juan_token}"

ticket_data = {"title": "Test", "description": "Test", "category": "Otro", "priority": "medium"}
response = requests.post(f"{BASE_URL}/tickets/", json=ticket_data, headers=juan_headers)
ticket_id = response.json()['id']
print(f"Ticket creado: #{ticket_id}")

# Técnico intenta enviar mensaje
msg_data = {"text": "Hola, soy técnico"}
response = requests.post(f"{BASE_URL}/tickets/{ticket_id}/messages/", 
                        json=msg_data, headers=headers_auth)
print(f"Status: {response.status_code}")

# Guardar HTML de error en archivo
with open('error.html', 'w', encoding='utf-8') as f:
    f.write(response.text)
print("Error guardado en error.html")

# Buscar el error específico
if "Traceback" in response.text:
    start = response.text.find("Traceback")
    traceback_section = response.text[start:start+2000]
    print("\nError:")
    print(traceback_section)
