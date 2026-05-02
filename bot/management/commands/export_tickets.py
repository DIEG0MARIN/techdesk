"""
Management Command: export_tickets
Exporta tickets a CSV/JSON para GLPI
"""

from django.core.management.base import BaseCommand
from django.db.models import Q
from bot.models import Ticket
from bot.export_utils import (
    export_tickets_to_csv,
    export_tickets_to_json,
    export_high_priority_tickets,
    generate_glpi_batch_import
)
import json


class Command(BaseCommand):
    help = 'Exporta tickets a CSV/JSON para GLPI'

    def add_arguments(self, parser):
        parser.add_argument(
            '--format',
            type=str,
            choices=['csv', 'json'],
            default='csv',
            help='Formato de exportación (csv o json)'
        )
        
        parser.add_argument(
            '--filter',
            type=str,
            default=None,
            help='Filtro: high (alta prioridad), open (abiertos), etc.'
        )
        
        parser.add_argument(
            '--output',
            type=str,
            default=None,
            help='Nombre del archivo de salida (sin extensión)'
        )
        
        parser.add_argument(
            '--glpi-format',
            action='store_true',
            help='Genera en formato especial para importación GLPI'
        )

    def handle(self, *args, **options):
        fmt = options['format']
        filter_type = options['filter']
        output_file = options['output']
        glpi_format = options['glpi_format']

        # Obtiene los tickets a exportar
        tickets = Ticket.objects.all()
        
        if filter_type == 'high':
            tickets = tickets.filter(Q(priority='high') | Q(priority='urgent'))
            self.stdout.write(self.style.SUCCESS('✓ Filtrando tickets de alta prioridad'))
        
        elif filter_type == 'open':
            tickets = tickets.filter(status='open')
            self.stdout.write(self.style.SUCCESS('✓ Filtrando tickets abiertos'))
        
        elif filter_type == 'assigned':
            tickets = tickets.exclude(assigned_to__isnull=True)
            self.stdout.write(self.style.SUCCESS('✓ Filtrando tickets asignados'))
        
        # Exporta según el formato
        if glpi_format:
            # Formato especial para GLPI
            glpi_data = generate_glpi_batch_import(tickets)
            
            if output_file:
                filename = f"{output_file}.json"
            else:
                import datetime
                timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
                filename = f"glpi_batch_{timestamp}.json"
            
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(glpi_data, f, ensure_ascii=False, indent=2)
            
            self.stdout.write(
                self.style.SUCCESS(f'\n✅ Exportación GLPI completada: {filename}')
            )
            self.stdout.write(f'   Total tickets: {len(glpi_data["tickets"])}')
        
        elif fmt == 'json':
            content, filename = export_tickets_to_json(
                tickets,
                filename=output_file
            )
            
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(content)
            
            self.stdout.write(
                self.style.SUCCESS(f'\n✅ Exportación JSON completada: {filename}')
            )
        
        else:  # CSV
            content, filename = export_tickets_to_csv(
                tickets,
                filename=output_file
            )
            
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(content)
            
            self.stdout.write(
                self.style.SUCCESS(f'\n✅ Exportación CSV completada: {filename}')
            )
        
        self.stdout.write(f'   Total tickets exportados: {len(tickets)}')
