"""
Script para registrar/verificar webhook de Telegram
"""
import os
import requests
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
if not BOT_TOKEN:
    print("❌ ERROR: TELEGRAM_BOT_TOKEN no está en .env")
    exit(1)

# ============================================================================
# Opción 1: VERIFICAR webhook actual
# ============================================================================
print("🔍 Verificando configuración actual del webhook...")

url = f"https://api.telegram.org/bot{BOT_TOKEN}/getWebhookInfo"
response = requests.get(url)
info = response.json()

if info['ok']:
    webhook_info = info['result']
    print(f"\n✅ Webhook info:")
    print(f"   URL: {webhook_info.get('url', 'NO CONFIGURADA')}")
    print(f"   Pending updates: {webhook_info.get('pending_update_count', 0)}")
    print(f"   Last error: {webhook_info.get('last_error_message', 'Ninguno')}")
else:
    print(f"❌ Error: {info['description']}")

# ============================================================================
# Opción 2: CONFIGURAR webhook (descomenta para usar)
# ============================================================================
print("\n" + "=" * 70)
print("Para CONFIGURAR un nuevo webhook:")
print("=" * 70)
print("""
# 1. Con ngrok local (desarrollo)
url_webhook = "https://abc123.ngrok.io/bot/webhook/"

# 2. O URL en producción
url_webhook = "https://tudominio.com/bot/webhook/"

# Luego ejecuta:
import requests
url = f"https://api.telegram.org/bot{BOT_TOKEN}/setWebhook"
response = requests.post(url, json={"url": url_webhook})
print(response.json())
""")

# ============================================================================
# Opción 3: ELIMINAR webhook (para resetear)
# ============================================================================
print("\n" + "=" * 70)
print("Para ELIMINAR el webhook y usar POLLING:")
print("=" * 70)
print("""
url = f"https://api.telegram.org/bot{BOT_TOKEN}/deleteWebhook"
response = requests.post(url)
print(response.json())
""")
