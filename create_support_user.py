#!/usr/bin/env python
"""Crear usuario técnico para tests"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User

# Crear usuario soporte (técnico)
user, created = User.objects.get_or_create(username='soporte')
user.set_password('soporte123')
user.email = 'soporte@techdesk.local'
user.first_name = 'Soporte'
user.last_name = 'Técnico'
user.is_staff = True
user.save()

print(f"✅ Usuario 'soporte' {'creado' if created else 'actualizado'} como staff")
print(f"   Username: soporte")
print(f"   Password: soporte123")
print(f"   is_staff: {user.is_staff}")
