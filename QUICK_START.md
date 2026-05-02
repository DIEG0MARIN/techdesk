# ⚡ INICIO RÁPIDO — v0.2.0 (30 segundos)

**Tú estás aquí**: Versión 0.2.0 completada  
**Qué sigue**: Testing manual

---

## 🎯 En 3 Pasos

### **Paso 1: Lee una guía (10 min)**

Elige UNA según tu rol:

| Rol | Lee |
|-----|-----|
| **Soy usuario que crea tickets** | [USER_GUIDE.md](USER_GUIDE.md) |
| **Soy técnico que gestiona tickets** | [ADMIN_GUIDE.md](ADMIN_GUIDE.md) |
| **Soy QA y voy a testear** | [TESTING_GUIDE.md](TESTING_GUIDE.md) |
| **Soy DevOps, voy a deployar** | [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) |
| **Soy PM/manager** | [ROADMAP.md](ROADMAP.md) |

### **Paso 2: Verifica que funciona (5 min)**

```powershell
# Terminal 1:
python manage.py runserver
# Espera: "Starting development server at http://127.0.0.1:8000/"

# Terminal 2:
ngrok http 8000
# Copia la URL (ej: https://xxx.ngrok-free.dev)

# Terminal 3:
$TOKEN = "8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8"
$URL = "https://YOUR_NGROK_URL/bot/webhook/"
curl "https://api.telegram.org/bot$TOKEN/setWebhook?url=$URL"
# Respuesta: {"ok":true}
```

### **Paso 3: Prueba en Telegram (5 min)**

- Abre Telegram
- Busca `@TechDeskUniBot`
- Escribe `/start`
- Sigue los 5 pasos para crear un ticket
- ✅ Listo

---

## 🧪 Testing (Si eres QA)

```
1. Abre http://127.0.0.1:8000/admin
2. Login (usuario: admin)
3. Ve a "Tickets"
4. Sigue TESTING_GUIDE.md paso a paso
5. Marca los 15 items del checklist
6. Reporta resultados
```

---

## 📚 Otros Documentos

| Archivo | Para Qué | Urgente? |
|---------|----------|----------|
| **README.md** | Overview del proyecto | ✅ Lee primero |
| **DEPLOYMENT_GUIDE.md** | Desplegar a produccion | Solo si vas a deploy |
| **ROADMAP.md** | Qué viene después | Cuando termine v0.2 |
| **CHANGELOG.md** | Qué cambió en cada versión | Referencia |
| **SUMMARY.md** | Resumen completo de sesión | Revisión |
| **FILES_SUMMARY.md** | Qué archivos se crearon | Referencia |

---

## ✅ Checklist Rápido

- [ ] Django runserver funciona
- [ ] ngrok está corriendo
- [ ] Bot responde en Telegram
- [ ] Admin panel carga (http://127.0.0.1:8000/admin)
- [ ] Puedo crear ticket desde bot
- [ ] Puedo ver ticket en admin
- [ ] Puedo filtrar/buscar en admin
- [ ] Puedo ejecutar acciones (assign, progress, resolved)
- [ ] Usuario recibe notificación en Telegram

---

## 🆘 Si Algo No Funciona

| Problema | Solución |
|----------|----------|
| Bot no responde | Revisa webhook con `getWebhookInfo` (DEPLOYMENT_GUIDE.md tiene comando) |
| Admin no carga | Ejecuta `python manage.py check` en terminal |
| Migraciones fallaron | Revisa: `python manage.py migrate --plan` |
| Acciones no funcionan | Verifica logs en terminal donde corre Django |

---

## 🚀 Listo Para...

- ✅ Testing (TESTING_GUIDE.md)
- ✅ Desplegar (DEPLOYMENT_GUIDE.md)
- ✅ Próxima fase v0.3.0 (ROADMAP.md)

---

**¡Adelante! 🎉**

Lee la guía correspondiente a tu rol, testea, y reporta. ✅
