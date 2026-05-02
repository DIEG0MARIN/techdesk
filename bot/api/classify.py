# ============================================================================
# CLASIFICACIÓN IA — Motor de clasificación de textos por palabras clave
# ============================================================================

"""
Fase 1: Clasificación por palabras clave (fast, free)
Fase 2: Integración con Claude/OpenAI (Fase 5)

El clasificador recibe texto libre del usuario y devuelve:
- categoría
- subcategoría
- prioridad
- razón
- confianza (0.0 a 1.0)
"""

import re
from typing import Dict, Tuple

# ============================================================================
# BASE DE CONOCIMIENTO — Palabras clave por categoría/subcategoría
# ============================================================================

CLASSIFICATION_RULES = {
    "Acceso & Autenticación": {
        "olvide_contraseña": {
            "keywords": ["contraseña", "password", "olvid", "reset", "no recuerd"],
            "priority": "medium",
        },
        "no_puedo_entrar": {
            "keywords": ["no puedo entrar", "acceso denegado", "login", "credencial"],
            "priority": "medium",
        },
        "2fa_problema": {
            "keywords": ["2fa", "autenticación", "código", "sms", "google authenticator"],
            "priority": "medium",
        },
    },
    
    "Licencias & Software": {
        "stata_error": {
            "keywords": ["stata", "licencia stata", "stata license", "stata vencido"],
            "priority": "high",
        },
        "spss": {
            "keywords": ["spss", "ibm spss"],
            "priority": "high",
        },
        "r_software": {
            "keywords": ["r studio", "rstudio", "r programming"],
            "priority": "medium",
        },
        "matlab": {
            "keywords": ["matlab", "simulink"],
            "priority": "high",
        },
        "licencia_vencida": {
            "keywords": ["licencia vencida", "licencia expirada", "vencimiento"],
            "priority": "high",
        },
        "software_no_instala": {
            "keywords": ["no instala", "no se instala", "instalación falla", "error instalación"],
            "priority": "medium",
        },
    },
    
    "Red & Internet": {
        "wifi": {
            "keywords": ["wifi", "wi-fi", "conexión", "red inalámbrica", "señal"],
            "priority": "high",
        },
        "internet": {
            "keywords": ["internet", "navegador", "cargas lento", "no hay internet"],
            "priority": "high",
        },
        "vpn": {
            "keywords": ["vpn", "remoto", "acceso remoto"],
            "priority": "high",
        },
    },
    
    "Hardware": {
        "pc_lento": {
            "keywords": ["computadora lento", "pc lento", "lag", "tarda mucho", "rendimiento"],
            "priority": "high",
        },
        "impresora": {
            "keywords": ["impresora", "imprimir", "tinta", "papel"],
            "priority": "medium",
        },
        "monitor": {
            "keywords": ["monitor", "pantalla", "display"],
            "priority": "medium",
        },
        "usb_perifericos": {
            "keywords": ["usb", "mouse", "teclado", "periférico"],
            "priority": "medium",
        },
    },
    
    "Correo & Comunicación": {
        "outlook": {
            "keywords": ["outlook", "correo", "email", "mail"],
            "priority": "high",
        },
        "teams": {
            "keywords": ["teams", "reunión", "videollamada", "micrófono"],
            "priority": "high",
        },
    },
    
    "Almacenamiento & Archivos": {
        "onedrive": {
            "keywords": ["onedrive", "nube", "sincronización", "almacenamiento"],
            "priority": "medium",
        },
        "archivo_dañado": {
            "keywords": ["archivo dañado", "corrupto", "no abre"],
            "priority": "medium",
        },
    },
}

# ============================================================================
# PALABRAS CLAVE DE URGENCIA
# ============================================================================

URGENCY_INDICATORS = {
    "high": [
        "clase", "clase hoy", "clase en", "horas",
        "urgente", "urgencia",
        "ahora", "inmediato", "asap",
        "evaluación", "examen", "prueba",
        "reunión", "presentación",
        "no funciona", "roto", "caída"
    ],
    "critical": [
        "clase en 1 hora", "clase en 2 horas",
        "en 30 minutos", "en media hora",
        "emergencia", "crítico"
    ]
}

# ============================================================================
# FUNCIÓN PRINCIPAL DE CLASIFICACIÓN
# ============================================================================

def classify_text(text: str) -> Dict:
    """
    Clasifica un texto libre del usuario.
    
    Returns:
    {
        "categoria": str,
        "subcategoria": str,
        "prioridad": str,  # low, medium, high, critical
        "razon": str,
        "confianza": float  # 0.0 a 1.0
    }
    """
    
    text_lower = text.lower()
    
    # ========================================================================
    # Paso 1: Detectar urgencia
    # ========================================================================
    urgency_score = "medium"  # default
    
    for indicator in URGENCY_INDICATORS.get("critical", []):
        if indicator in text_lower:
            urgency_score = "critical"
            break
    
    if urgency_score != "critical":
        for indicator in URGENCY_INDICATORS.get("high", []):
            if indicator in text_lower:
                urgency_score = "high"
                break
    
    # ========================================================================
    # Paso 2: Buscar coincidencias de categoría/subcategoría
    # ========================================================================
    best_match = None
    best_score = 0
    matching_keywords = []
    
    for category, subcategories in CLASSIFICATION_RULES.items():
        for subcat, rules in subcategories.items():
            keywords = rules.get("keywords", [])
            # Buscar coincidencias: palabra exacta O contiene la palabra
            matches = sum(1 for kw in keywords if kw in text_lower or text_lower.find(kw.lower()) >= 0)
            
            if matches > best_score:
                best_score = matches
                best_match = {
                    "categoria": category,
                    "subcategoria": subcat,
                    "default_priority": rules.get("priority", "medium"),
                }
                matching_keywords = [kw for kw in keywords if kw in text_lower or text_lower.find(kw.lower()) >= 0]
    
    # ========================================================================
    # Paso 3: Determinar prioridad final
    # ========================================================================
    if best_match:
        default_priority = best_match.get("default_priority", "medium")
        
        # Escalar prioridad si hay urgencia
        if urgency_score == "critical":
            priority = "critical"
        elif urgency_score == "high":
            if default_priority in ["low", "medium"]:
                priority = "high"
            else:
                priority = default_priority
        else:
            priority = default_priority
        
        # Calcular confianza basada en match de keywords
        confianza = min(0.95, 0.5 + (best_score * 0.15))
        
        return {
            "categoria": best_match["categoria"],
            "subcategoria": best_match["subcategoria"],
            "prioridad": priority,
            "razon": f"Detectado: {', '.join(matching_keywords[:2])}",
            "confianza": round(confianza, 2)
        }
    
    # ========================================================================
    # Paso 4: Default si no hay match
    # ========================================================================
    return {
        "categoria": "Otro",
        "subcategoria": "General",
        "prioridad": urgency_score,
        "razon": "No se en contra coincidencia exacta, puedes corregir",
        "confianza": 0.3
    }


# ============================================================================
# FUNCIÓN AUXILIAR — Convertir prioridad de BD a UI friendly
# ============================================================================

def get_priority_user_friendly(priority: str) -> str:
    """Convierte prioridad técnica a lenguaje usuario-friendly"""
    mapping = {
        "critical": "⚠️ Urente - Hoy",
        "high": "📌 Importante - Hoy",
        "medium": "📋 Normal - Próximos días",
        "low": "✅ Puede esperar"
    }
    return mapping.get(priority, "📋 Normal")


def get_category_user_friendly(category: str) -> str:
    """Convierte categoría técnica a lenguaje usuario-friendly"""
    mapping = {
        "Acceso & Autenticación": "🔐 Acceso a cuenta",
        "Licencias & Software": "💻 Software",
        "Red & Internet": "🌐 Conexión",
        "Hardware": "🖥️ Equipo",
        "Correo & Comunicación": "💬 Comunicación",
        "Almacenamiento & Archivos": "📁 Archivos",
    }
    return mapping.get(category, category)


# ============================================================================
# TESTS (para debugging)
# ============================================================================

if __name__ == "__main__":
    test_cases = [
        "No puedo abrir Stata, dice que la licencia venció y tengo clase en 2 horas",
        "Olvídé mi contraseña",
        "No me conecta al wifi y necesito acceder a la clase en 30 minutos",
        "La computadora está muy lenta",
    ]
    
    print("=" * 70)
    print("🧪 TEST CLASIFICADOR")
    print("=" * 70)
    
    for text in test_cases:
        result = classify_text(text)
        print(f"\n📝 Texto: {text}")
        print(f"   {result}")
