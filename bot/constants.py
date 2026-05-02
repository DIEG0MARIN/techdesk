"""
TECHDESK - Configuración de Categorías, Sedes y Prioridades
Estructura escalable para agregar/modificar datos sin tocar lógica del bot
"""

# ============================================================================
# CATEGORÍAS Y SUBCATEGORÍAS (Agrupadas por Área)
# ============================================================================
CATEGORIES = {
    "USUARIOS": {
        "display_name": "👤 Gestión de Usuarios",
        "subcategories": [
            "Creación de usuario",
            "Creación usuario dominio",
            "Desbloqueo de usuario",
            "Bloqueo de usuario",
            "Bloqueo usuario dominio",
            "Asignación clave",
            "Asignación PIN",
            "Restablecer contraseña usuario dominio",
            "Ajuste usuario dominio",
            "Eliminación usuario dominio",
            "Creación usuario wifi",
            "Desbloqueo usuario wifi",
        ]
    },
    "HARDWARE": {
        "display_name": "🖥️ Hardware y Dispositivos",
        "subcategories": [
            "Instalación",
            "Instalación PC",
            "Instalación Periféricos",
            "Instalación Software",
            "Instalación servidores",
            "Instalación punto de red",
            "Respaldo PC",
            "Respaldo Servidor",
            "Traslado PC",
            "Traslados",
            "Escaneo PC",
            "Escaneo USB",
            "Sincronización",
            "Sincronización Drive",
            "Sincronización de dominio",
            "Mantenimiento",
            "Mantenimiento Preventivo PC",
            "Mantenimiento Correctivo PC",
            "Mantenimiento servidores",
            "Mantenimiento impresora",
            "Mantenimiento escáner",
            "Mantenimiento VideoBeam",
            "Mantenimiento Cuarto eléctrico",
            "Instalación Toma Eléctrica Regulada",
            "Instalación VideoBeam",
            "Soporte Periférico",
            "Revisión VideoBeam",
            "Revisión Audio y Micrófono",
            "Revisión impresora",
            "Revisión escáner",
            "Revisión Toma Eléctrica Regulada",
            "Revisión Corte Eléctrico",
        ]
    },
    "IMPRESORAS": {
        "display_name": "🖨️ Servicios de Impresión",
        "subcategories": [
            "Atasco de impresora",
            "Cambio de toner",
            "Cambio de cinta",
            "Configuración de impresora",
            "Configuración de escáner",
            "Solicitud de papel",
        ]
    },
    "RED": {
        "display_name": "🌐 Red e Infraestructura",
        "subcategories": [
            "Cableado estructurado",
            "Lentitud de red",
            "Sin red",
            "Soporte Camaras de seguridad",
            "Control de acceso",
            "Grupos",
        ]
    },
    "SOFTWARE": {
        "display_name": "💻 Software y Licencias",
        "subcategories": [
            "Office",
            "Adobe",
            "Antivirus",
            "Bloquear Software",
            "Desbloquear Software",
            "Bloquear USB",
            "Desbloquear USB",
            "Bloqueo Acceso Web",
            "Stata",
            "Nvivo",
            "R Studio",
            "Kahoot",
            "OCS",
            "Unicheck",
            "Denwa",
            "Flipwit",
        ]
    },
    "AUDIOVISUALES": {
        "display_name": "🎬 Servicios Audiovisuales y Streaming",
        "subcategories": [
            "Streaming",
            "Facebook live",
            "Youtube live",
            "Soporte Auditorio",
            "Soporte Carteleras digitales",
            "Soporte VideoBeam",
            "Toma de fotografía",
            "Grabación de sonido",
            "Grabación de video",
            "Descargar Grabación",
            "Fuente institucional",
            "VCespresso",
            "Plugins",
            "Acompañamiento Zoom",
            "Meet",
            "Zoom",
            "Producción Audiovisual",
            "Producción Audiovisual para transmisión",
        ]
    },
    "ASISTENCIA": {
        "display_name": "🤝 Asistencia a Eventos",
        "subcategories": [
            "Asistencia Eventos HIUSJ",
            "Asistencia Eventos HSJ",
            "Asistencia Eventos externos",
            "Asistencia Eventos Internos",
            "Asistencia Salón",
            "Acompañamiento a proveedor",
            "Soporte Sistema Biométrico",
            "Soporte Torniquete",
            "Soporte Digiturno",
        ]
    },
    "MISCELANEO": {
        "display_name": "📋 Otros",
        "subcategories": [
            "Carpeta compartida",
            "Conexión remota",
            "Reporte",
            "Spam",
            "Sospechoso",
            "Consola",
            "Permisos",
            "Permisos de red",
            "Si - Respaldo BD",
            "Si - Soporte SI",
            "Backup",
            "Carnetización FUCS",
            "Carnetización HSJ",
            "Creación de instructivos",
            "Inducción",
            "Asignación de equipo al aplicativo",
            "Actualización",
            "Falla ingreso página web",
            "Préstamo de Dispositivos",
            "Préstamo de Micrófono",
            "Préstamo de Portátiles",
            "Préstamo de Sonido",
            "Préstamo de VideoBeam",
            "Préstamo de Apuntador",
            "Informes",
            "Masivo",
            "Obras FUCS",
        ]
    },
}

# ============================================================================
# UBICACIONES / SEDES
# ============================================================================
LOCATIONS = [
    "Edificio SAPD",
    "ED. MRP",
    "ED. JORGE RUIZ",
    "ED. ROBERTO JARAMILLO",
    "ED. EDUARDO PALACIOS",
    "ED. EDGAR MUÑOZ",
    "ED. CIENCIAS BASICAS",
    "Biblioteca",
    "Rectoría",
    "Otro",  # Permite que el usuario especifique
]

# ============================================================================
# PRIORIDADES
# ============================================================================
PRIORITIES = [
    ("low", "🟢 Baja"),
    ("medium", "🟡 Media"),
    ("high", "🔴 Alta"),
    ("urgent", "🔴🔴 Urgente"),
]

# ============================================================================
# FUNCIONES AUXILIARES
# ============================================================================

def get_categories_list():
    """Retorna lista de categorías principales para botones inline"""
    return [(cat_key, cat_data["display_name"]) for cat_key, cat_data in CATEGORIES.items()]

def get_subcategories(category_key):
    """Retorna lista de subcategorías para una categoría específica"""
    if category_key in CATEGORIES:
        return CATEGORIES[category_key]["subcategories"]
    return []

def get_category_display_name(category_key):
    """Retorna el nombre mostrable de una categoría"""
    if category_key in CATEGORIES:
        return CATEGORIES[category_key]["display_name"]
    return category_key

def get_all_subcategories():
    """Retorna TODAS las subcategorías de todas las categorías (para choices en modelos)"""
    subcats = []
    for category_data in CATEGORIES.values():
        for subcat in category_data["subcategories"]:
            subcats.append((subcat, subcat))
    return subcats

def get_location_choices():
    """Retorna las ubicaciones para choices en modelos"""
    return [(loc, loc) for loc in LOCATIONS]

def get_priority_choices():
    """Retorna las prioridades para choices en modelos"""
    return PRIORITIES
