"""
TechDesk - Exportación de Tickets a GLPI
Proporciona funciones para exportar tickets en formato CSV y JSON
"""

import json
import csv
from io import StringIO
from datetime import datetime
from .models import Ticket
from .constants import get_category_display_name


def format_ticket_for_export(ticket):
    """
    Convierte un objeto Ticket a diccionario con campos compatibles con GLPI
    
    Campos de salida (compatibles con GLPI):
    - id: ID del ticket en TechDesk
    - title: Título del ticket
    - category: Categoría principal
    - subcategory: Subcategoría
    - description: Descripción del problema
    - location: Ubicación / Edificio
    - priority: Prioridad (low, medium, high, urgent)
    - status: Estado (open, assigned, in_progress, closed)
    - requester_name: Nombre del solicitante
    - requester_telegram: Usuario de Telegram del solicitante
    - assigned_to: Nombre del técnico asignado (si aplica)
    - created_at: Fecha de creación (ISO format)
    - updated_at: Fecha de última actualización (ISO format)
    """
    
    ticket_dict = {
        "ID": f"TechDesk-{ticket.id}",
        "Título": ticket.title,
        "Categoría": get_category_display_name(ticket.category) if ticket.category else "",
        "Subcategoría": ticket.subcategory or "",
        "Descripción": ticket.description,
        "Ubicación": ticket.location or "",
        "Prioridad": ticket.get_priority_display(),
        "Estado": ticket.get_status_display(),
        "Solicitante": f"{ticket.conversation.user.first_name} {ticket.conversation.user.last_name}".strip(),
        "Usuario Telegram": ticket.conversation.user.username or f"@{ticket.conversation.user.telegram_id}",
        "Técnico Asignado": f"{ticket.assigned_to.first_name} {ticket.assigned_to.last_name}".strip() if ticket.assigned_to else "Sin asignar",
        "Fecha Creación": ticket.created_at.isoformat(),
        "Fecha Actualización": ticket.updated_at.isoformat(),
    }
    
    return ticket_dict


def export_tickets_to_csv(tickets=None, filename=None):
    """
    Exporta tickets a formato CSV compatible con GLPI
    
    Args:
        tickets: QuerySet o lista de Ticket objects
        filename: Nombre del archivo (sin extensión .csv)
    
    Returns:
        str: Contenido CSV como string
    """
    
    if tickets is None:
        tickets = Ticket.objects.all()
    
    if not filename:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"techdesk_tickets_{timestamp}.csv"
    
    # Convierte tickets a diccionarios
    tickets_data = [format_ticket_for_export(ticket) for ticket in tickets]
    
    if not tickets_data:
        return None
    
    # Crea el CSV
    output = StringIO()
    fieldnames = list(tickets_data[0].keys())
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction='ignore')
    
    writer.writeheader()
    writer.writerows(tickets_data)
    
    csv_content = output.getvalue()
    output.close()
    
    return csv_content, filename


def export_tickets_to_json(tickets=None, filename=None):
    """
    Exporta tickets a formato JSON compatible con GLPI
    
    Args:
        tickets: QuerySet o lista de Ticket objects
        filename: Nombre del archivo (sin extensión .json)
    
    Returns:
        tuple: (contenido JSON como string, nombre del archivo)
    """
    
    if tickets is None:
        tickets = Ticket.objects.all()
    
    if not filename:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"techdesk_tickets_{timestamp}.json"
    
    # Convierte tickets a diccionarios
    tickets_data = [format_ticket_for_export(ticket) for ticket in tickets]
    
    # Crea estructura JSON con metadatos
    export_data = {
        "metadata": {
            "source": "TechDesk",
            "export_date": datetime.now().isoformat(),
            "total_tickets": len(tickets_data),
        },
        "tickets": tickets_data
    }
    
    json_content = json.dumps(export_data, ensure_ascii=False, indent=2)
    
    return json_content, filename


def export_tickets_by_filters(filters=None):
    """
    Exporta tickets aplicando filtros
    
    Args:
        filters: Dict con filtros Django ORM
        Ejemplo: {"priority": "high", "status": "open"}
    
    Returns:
        tickets: QuerySet filtrado
    """
    
    tickets = Ticket.objects.all()
    
    if filters:
        tickets = tickets.filter(**filters)
    
    return tickets


def export_high_priority_tickets(format='csv'):
    """
    Exporta solo tickets con prioridad alta o urgente
    """
    
    tickets = Ticket.objects.filter(priority__in=['high', 'urgent'])
    
    if format == 'json':
        return export_tickets_to_json(tickets)
    else:
        return export_tickets_to_csv(tickets)


def export_assigned_tickets_by_technician(technician_id, format='csv'):
    """
    Exporta tickets asignados a un técnico específico
    """
    
    tickets = Ticket.objects.filter(assigned_to_id=technician_id)
    
    if format == 'json':
        return export_tickets_to_json(tickets)
    else:
        return export_tickets_to_csv(tickets)


def export_tickets_by_category(category, format='csv'):
    """
    Exporta tickets de una categoría específica
    """
    
    tickets = Ticket.objects.filter(category=category)
    
    if format == 'json':
        return export_tickets_to_json(tickets)
    else:
        return export_tickets_to_csv(tickets)


def generate_glpi_batch_import(tickets=None):
    """
    Genera un formato especial para importación masiva a GLPI
    Compatible con la API REST de GLPI
    
    Estructura:
    {
        "tickets": [
            {
                "name": "Título",
                "content": "Descripción",
                "urgency": 2 (1-5),
                "impact": 2 (1-5),
                "priority": 2 (1-5),
                ...más campos GLPI...
            }
        ]
    }
    """
    
    if tickets is None:
        tickets = Ticket.objects.all()
    
    # Mapeo de prioridades TechDesk -> GLPI (1-5)
    priority_map = {
        'low': 2,
        'medium': 3,
        'high': 4,
        'urgent': 5,
    }
    
    glpi_tickets = []
    
    for ticket in tickets:
        glpi_ticket = {
            "name": ticket.title,
            "content": ticket.description,
            "urgency": priority_map.get(ticket.priority, 3),
            "impact": priority_map.get(ticket.priority, 3),
            "priority": priority_map.get(ticket.priority, 3),
            "category": ticket.subcategory or ticket.category,
            "location": ticket.location,
            "status": 1,  # 1 = New
            "date": ticket.created_at.isoformat(),
            # Campos adicionales GLPI
            "type": 1,  # 1 = Incident
            "requesttype": 1,  # 1 = Helpdesk
            "assignment_group": "Soporte TI",
            "assigned_to": ticket.assigned_to.first_name if ticket.assigned_to else None,
        }
        
        glpi_tickets.append(glpi_ticket)
    
    return {
        "tickets": glpi_tickets,
        "metadata": {
            "count": len(glpi_tickets),
            "format_version": "1.0",
            "target_system": "GLPI",
        }
    }


# Alias útiles
def export_csv(tickets=None):
    """Alias corto para exportar a CSV"""
    return export_tickets_to_csv(tickets)


def export_json(tickets=None):
    """Alias corto para exportar a JSON"""
    return export_tickets_to_json(tickets)
