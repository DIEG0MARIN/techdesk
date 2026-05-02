// CATEGORÍAS Y SUBCATEGORÍAS
export const CATEGORIES = {
  "USUARIOS": {
    display_name: "👤 Gestión de Usuarios",
    subcategories: [
      "Creación de usuario",
      "Creación usuario dominio",
      "Desbloqueo de usuario",
      "Bloqueo de usuario",
      "Asignación clave",
      "Asignación PIN",
      "Restablecer contraseña usuario dominio",
    ]
  },
  "HARDWARE": {
    display_name: "🖥️ Hardware y Dispositivos",
    subcategories: [
      "Instalación",
      "Instalación PC",
      "Instalación Periféricos",
      "Mantenimiento",
      "Mantenimiento Preventivo PC",
      "Mantenimiento Correctivo PC",
      "Soporte Periférico",
    ]
  },
  "IMPRESORAS": {
    display_name: "🖨️ Servicios de Impresión",
    subcategories: [
      "Atasco de impresora",
      "Cambio de toner",
      "Cambio de cinta",
      "Configuración de impresora",
    ]
  },
  "RED": {
    display_name: "🌐 Red e Infraestructura",
    subcategories: [
      "Cableado estructurado",
      "Lentitud de red",
      "Sin red",
      "Soporte Camaras de seguridad",
    ]
  },
  "SOFTWARE": {
    display_name: "💻 Software y Licencias",
    subcategories: [
      "Office",
      "Adobe",
      "Antivirus",
      "Bloquear Software",
      "Desbloquear Software",
    ]
  },
  "AUDIOVISUALES": {
    display_name: "🎬 Servicios Audiovisuales",
    subcategories: [
      "Streaming",
      "Facebook live",
      "Youtube live",
      "Soporte Auditorio",
      "Acompañamiento Zoom",
    ]
  },
};

// UBICACIONES / SEDES
export const LOCATIONS = [
  "Edificio SAPD",
  "ED. MRP",
  "ED. JORGE RUIZ",
  "ED. ROBERTO JARAMILLO",
  "ED. EDUARDO PALACIOS",
  "ED. EDGAR MUÑOZ",
  "ED. CIENCIAS BASICAS",
  "Biblioteca",
  "Rectoría",
  "Otro",
];

// PRIORIDADES
export const PRIORITIES = [
  { value: "low", label: "🟢 Baja" },
  { value: "medium", label: "🟡 Media" },
  { value: "high", label: "🔴 Alta" },
  { value: "urgent", label: "🔴🔴 Urgente" },
];
