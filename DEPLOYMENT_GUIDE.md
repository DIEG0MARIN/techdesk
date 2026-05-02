# 🚀 GUÍA DE DESPLIEGUE — TechDesk v0.2.0

**Cómo pasar de desarrollo (local) a producción (servidor real).**

---

## **RESUMEN RÁPIDO** ⚡

Este proyecto está listo para desplegar en un servidor Linux/Windows con Django.

**Requisitos mínimos:**
- Servidor con 2GB RAM (máximo 100 usuarios simultáneos)
- Python 3.12
- Base de datos: SQLite (dev) o MySQL (producción)
- Dominio personalizado: `soporte.universidad.edu.co`
- Certificado SSL (HTTPS)

**Tiempo estimado:** 2-3 horas si usas servicios managed (Heroku, PythonAnywhere, DigitalOcean).

---

## **OPCIÓN A: Heroku (Más fácil, recomendado para empezar)** ☁️

### **Ventajas:**
- ✅ Solo presionar botón
- ✅ Dominio automático
- ✅ SSL incluido
- ✅ Aplicaciones pequeñas: gratis
- ✅ No administrar servidor

### **Desventajas:**
- ❌ Más caro en escala
- ❌ Perderás datos si no usas BD externa

### **Pasos:**

#### **1. Crear archivo `Procfile`**

En la carpeta raíz del proyecto:
```
web: gunicorn config.wsgi
```

#### **2. Crear archivo `requirements.txt`** (actualizar)

```bash
cd c:\Users\diego\Desktop\techdesk
pip freeze > requirements.txt
```

Asegúrate de incluir:
```
Django==4.2
python-telegram-bot==20.7
gunicorn==23.0.0
whitenoise==6.7.0
python-dotenv==1.0.0
django-cors-headers==4.3.1
```

#### **3. Crear `runtime.txt`**

```
python-3.12.0
```

#### **4. Modificar `config/settings.py`**

```python
# En la parte de DEBUG
DEBUG = os.getenv('DEBUG', 'False') == 'True'

# Agregar Heroku:
import os
if os.getenv('HEROKU'):
    ALLOWED_HOSTS = ['tu-app.herokuapp.com', 'www.tu-app.herokuapp.com']
    CSRF_TRUSTED_ORIGINS = ['https://tu-app.herokuapp.com']
else:
    ALLOWED_HOSTS = ['127.0.0.1', 'localhost']

# Aquí va tu dominio real después
```

#### **5. Crear archivo `.env.production`**

**NO SUBAS ESTO A GIT.** Lo harás en Heroku panel:

```
DEBUG=False
SECRET_KEY=tu-clave-secreta-super-larga-de-50-caracteres
ALLOWED_HOSTS=soporte.universidad.edu.co,www.soporte.universidad.edu.co
BOT_TOKEN=8700377163:AAHpwYrY3sbiNHnHsmIUWOv90HDP9QMh2-8
TELEGRAM_WEBHOOK_URL=https://soporte.universidad.edu.co/bot/webhook/
DATABASE_URL=sqlite:///db.sqlite3
```

#### **6. Crear cuenta en Heroku**

- Visita [heroku.com](https://www.heroku.com)
- Sign up (crea tu cuenta)
- Descarga Heroku CLI: [cli.heroku.com](https://cli.heroku.com)

#### **7. Conectar repositorio Git**

```bash
heroku login
heroku create tu-app-techdesk
git push heroku main
```

#### **8. Configurar variables**

```bash
heroku config:set BOT_TOKEN=tu-token
heroku config:set SECRET_KEY=tu-clave-secreta
heroku config:set DEBUG=False
```

#### **9. Ejecutar migraciones**

```bash
heroku run python manage.py migrate
heroku run python manage.py createsuperuser
```

#### **10. Registrar webhook en Telegram**

```bash
HEROKU_URL=tu-app-techdesk.herokuapp.com
curl -X POST "https://api.telegram.org/bot{BOT_TOKEN}/setWebhook?url=https://${HEROKU_URL}/bot/webhook/"
```

### **Listo!** 
Tu bot está en `https://tu-app-techdesk.herokuapp.com`  
Admin panel en `https://tu-app-techdesk.herokuapp.com/admin`

---

## **OPCIÓN B: DigitalOcean Droplet (Más control, pro) 🔧**

### **Costo:**
- **Droplet 2GB**: $6/mes
- **Database PostgreSQL**: $15/mes
- **Total**: ~$20/mes
- **Escala**: 500+ usuarios simultáneos

### **Ventajas:**
- ✅ Control total
- ✅ Más barato que Heroku en escala
- ✅ Mejor para datos sensibles
- ✅ PostgreSQL incluido

### **Desventajas:**
- ❌ Requiere conocimiento Linux
- ❌ Debes administrar servidor

### **Pasos resumidos:**

1. **Crear droplet Ubuntu 22.04 (2GB)**
   - Visita [digitalocean.com](https://www.digitalocean.com)
   - "Create Droplet"
   - Selecciona 2GB RAM
   - Region cercana a usuarios
   
2. **Conectar vía SSH**
   ```bash
   ssh root@IP-DEL-DROPLET
   ```

3. **Instalar requisitos**
   ```bash
   apt update && apt upgrade -y
   apt install python3.12 python3.12-venv postgresql postgresql-contrib nginx git -y
   ```

4. **Clonar proyecto**
   ```bash
   git clone https://github.com/tu-usuario/techdesk.git
   cd techdesk
   python3.12 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

5. **Configurar PostgreSQL**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE techdesk;
   CREATE USER techdesk WITH PASSWORD 'contraseña-segura';
   GRANT ALL PRIVILEGES ON DATABASE techdesk TO techdesk;
   \q
   ```

6. **Actualizar `settings.py`**
   ```python
   DATABASES = {
       'default': {
           'ENGINE': 'django.db.backends.postgresql',
           'NAME': 'techdesk',
           'USER': 'techdesk',
           'PASSWORD': 'contraseña-segura',
           'HOST': 'localhost',
           'PORT': '5432',
       }
   }
   ```

7. **Ejecutar migraciones**
   ```bash
   python manage.py migrate
   python manage.py createsuperuser
   ```

8. **Configurar Nginx (reverse proxy)**
   ```bash
   sudo nano /etc/nginx/sites-available/techdesk
   ```
   
   Contenido:
   ```nginx
   server {
       listen 80;
       server_name soporte.universidad.edu.co;
       
       location / {
           proxy_pass http://127.0.0.1:8000;
           proxy_set_header Host $host;
       }
       
       location /static/ {
           alias /root/techdesk/static/;
       }
   }
   ```

9. **Iniciar Gunicorn**
   ```bash
   pip install gunicorn
   gunicorn config.wsgi:application --bind 0.0.0.0:8000
   ```

10. **SSL con Let's Encrypt**
    ```bash
    apt install certbot python3-certbot-nginx -y
    certbot --nginx -d soporte.universidad.edu.co
    ```

### **Listo!**  
Bot en `https://soporte.universidad.edu.co/bot/webhook/`  
Admin en `https://soporte.universidad.edu.co/admin`

---

## **OPCIÓN C: PythonAnywhere (Intermedio, muy fácil)** 🐍

### **Costo:**
- Básico gratuito: 1 app pequeña
- Pagado: $5/mes (suficiente para 100+ usuarios)

### **Ventajas:**
- ✅ No requiere Linux
- ✅ Muy fácil setup
- ✅ Buen balance costo/complejidad
- ✅ Excelente para educación

### **Pasos (resumido):**

1. Visita [pythonanywhere.com](https://www.pythonanywhere.com)
2. Sign up → "Beginner" account
3. Upload your files o conecta GitHub
4. Set up virtual environment
5. Crea Django web app
6. Configura URL webhook
7. Setup SSL (automático)
8. Listo! En 15 minutos

---

## **CHECKLIST PRE-DESPLIEGUE** ✅

Antes de desplegar, verifica:

```
SEGURIDAD:
☐ DEBUG = False en production
☐ SECRET_KEY es única y no en git
☐ ALLOWED_HOSTS configurado correctamente
☐ CSRF_TRUSTED_ORIGINS incluye tu dominio
☐ SSL/HTTPS obligatorio
☐ BD backup automático

CONFIGURACIÓN:
☐ requirements.txt actualizado
☐ .env variables están en servidor (no en git)
☐ BOT_TOKEN registrado correctamente
☐ Webhook URL apunta al servidor correcto

DATOS:
☐ Base de datos migrada (python manage.py migrate)
☐ Superuser creado (python manage.py createsuperuser)
☐ Static files recolectados (python manage.py collectstatic)
☐ Media files folder creado si es necesario

TELEGRAM:
☐ Webhook registrado con Telegram API
☐ Bot token válido y funciona
☐ Respuestas automáticas de prueba

MONITOREO:
☐ Logs configurados para errores
☐ Email de alerta en caso de error
☐ Backup automático diario
☐ Monitor de uptime (uptime.com)
```

---

## **MONITOREO EN PRODUCCIÓN** 📊

### **¿Qué supervisar?**

1. **Disponibilidad del servidor**
   - Heroku: Dashboard automático
   - DigitalOcean: Monitoreo integrado
   - Custom: UptimeRobot gratis

2. **Errores de la app**
   - Django logs: `/var/log/techdesk.log`
   - Telegram: recepciona errores 500 automáticamente

3. **Base de datos**
   - Tamaño de BD
   - Errores de conexión
   - Performance queries

4. **Usuarios activos**
   - Tickets creados por día
   - Técnicos conectados
   - Respuesta promedio

### **Alertas recomendadas:**
- ❌ Servidor down → Email inmediato
- ❌ Error 500 → Log y revisión
- ⚠️ BD > 1GB → Backup y limpiar
- 🔴 Sin respuesta > 2 horas → Aviso

---

## **ACTUALIZAR EN PRODUCCIÓN** 🔄

### **Sin pérdida de datos:**

```bash
# 1. En tu máquina local
git add .
git commit -m "Mejoras fase 3b: API endpoints"
git push origin main

# 2. En el servidor
git pull origin main
python manage.py migrate  # Si hay cambios en BD
python manage.py collectstatic --noinput  # Si hay cambios en static
systemctl restart techdesk  # O tu comando de restart

# 3. Verificar
curl https://soporte.universidad.edu.co/admin
# Debe cargar normalmente
```

---

## **ROLLBACK (Volver atrás)** ⏮️

Si algo falla:

```bash
# Ver commits anteriores
git log --oneline

# Volver a commit anterior
git revert CODIGO-COMMIT

# O simplemente:
git reset --hard HEAD~1

# Redeploy
git push origin main
```

---

## **RESPALDOS** 💾

### **Backup manual:**

```bash
# Base de datos
python manage.py dumpdata > backup.json

# O directamente BD:
sqlite3 db.sqlite3 ".backup backup.db"

# Guardar en Google Drive o AWS S3
```

### **Backup automático (recomendado):**

En Heroku:
```bash
heroku addons:create heroku-postgresql:basic
# Automático cada día
```

En DigitalOcean:
```bash
# Configurar backup diario en panel
# O usar script cron:
0 2 * * * /home/ubuntu/backup.sh
```

---

## **DOMINIO PERSONALIZADO** 🌐

### **1. Comprar dominio**
Recomendado: GoDaddy, Namecheap, o tu registrador local

### **2. Señalar a tu servidor**

**Para Heroku:**
- En Heroku panel → Domains → Add Domain
- Copiar el CNAME que te genera
- En registrador → Apuntar CNAME a ese valor

**Para DigitalOcean:**
- En DigitalOcean → Networking → Domains
- Agregar tu dominio
- Apuntar A record a IP del droplet

### **3. Esperar (hasta 48h)**
DNS propaga en el mundo.

### **4. SSL automático**
- Heroku: Automático
- DigitalOcean + Nginx: `certbot --nginx`

---

## **ESCALAR EN EL FUTURO** 📈

**Si creces a 1000+ usuarios:**

1. **BD**: Cambiar a PostgreSQL
2. **Cache**: Agregar Redis
3. **Storage**: AWS S3 para archivos
4. **API**: Load balancer para múltiples instancias
5. **Monitoring**: Datadog o New Relic

**Costo aproximado por 1000 usuarios activos:**
- DigitalOcean App Platform: $20/mes
- PostgreSQL: $15/mes
- Redis: $10/mes
- CDN + Storage: $5/mes
- **Total**: ~$50/mes

---

## **PREGUNTAS FRECUENTES** ❓

**P: ¿Puedo desplegar sin comprar dominio?**  
R: Sí, usarás URL de Heroku o DigitalOcean. Pero looks más profesional con dominio.

**P: ¿Afecta cambiar de SQLite a PostgreSQL?**  
R: No, si usas `dumpdata`. Pero requiere migración.

**P: ¿Cuánto cuesta?**  
R: Heroku gratis hasta cierto punto, luego $7+. DigitalOcean $6+. PythonAnywhere gratis.

**P: ¿Qué elijo?**  
R: Comienza con Heroku (gratis), luego migra a DigitalOcean si creces.

**P: ¿Necesito pagar ahora?**  
R: No, estás en desarrollo local. Pero ten un plan antes de producción.

---

## **SOPORTE** 🆘

- Documentación oficial Django: [docs.djangoproject.com](https://docs.djangoproject.com)
- Telegram Bot API: [core.telegram.org/bots/api](https://core.telegram.org/bots/api)
- Heroku Docs: [devcenter.heroku.com](https://devcenter.heroku.com)
- DigitalOcean Community: [digitalocean.com/community](https://www.digitalocean.com/community)

---

**Última actualización**: 5 de abril de 2026  
**Versión**: 0.2.0  
**Recomendación**: Relee esto cuando estés listo para producción.

---

**¿Listo? ¡Adelante!** 🚀
