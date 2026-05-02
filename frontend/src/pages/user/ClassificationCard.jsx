import React from 'react';

/**
 * ClassificationCard.jsx
 * Muestra la clasificación IA de manera user-friendly
 * NO usa terminología técnica
 */

export default function ClassificationCard({ classification, onConfirm, onCorrect }) {
  return (
    <div style={{
      backgroundColor: '#fff',
      border: '2px solid #e0e0e0',
      borderRadius: '12px',
      padding: '20px',
      marginVertical: '16px',
      animation: 'slideUp 0.4s ease-out'
    }}>
      {/* Encabezado */}
      <div style={{
        textAlign: 'center',
        marginBottom: '16px'
      }}>
        <h3 style={{
          margin: '0 0 8px 0',
          fontSize: '16px',
          fontWeight: '600',
          color: '#333'
        }}>
          ¿Es esto correcto?
        </h3>
        <p style={{
          margin: '0',
          fontSize: '13px',
          color: '#666'
        }}>
          Revisa la clasificación automática
        </p>
      </div>

      {/* Contenido de la clasificación */}
      <div style={{
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        {/* Tipo de problema */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{
            display: 'block',
            fontSize: '12px',
            color: '#999',
            fontWeight: '600',
            marginBottom: '4px',
            textTransform: 'uppercase'
          }}>
            Tipo de problema
          </label>
          <p style={{
            margin: '0',
            fontSize: '15px',
            color: '#333',
            fontWeight: '500'
          }}>
            {classification.categoria_display}
          </p>
        </div>

        {/* Subtipo */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{
            display: 'block',
            fontSize: '12px',
            color: '#999',
            fontWeight: '600',
            marginBottom: '4px',
            textTransform: 'uppercase'
          }}>
            Específicamente
          </label>
          <p style={{
            margin: '0',
            fontSize: '15px',
            color: '#333'
          }}>
            {classification.subcategoria.replace(/_/g, ' ')}
          </p>
        </div>

        {/* Urgencia */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{
            display: 'block',
            fontSize: '12px',
            color: '#999',
            fontWeight: '600',
            marginBottom: '4px',
            textTransform: 'uppercase'
          }}>
            Atención
          </label>
          <p style={{
            margin: '0',
            fontSize: '15px',
            fontWeight: '600',
            color: getPriorityColor(classification.prioridad)
          }}>
            {classification.prioridad_display}
          </p>
        </div>

        {/* Razón */}
        {classification.razon && (
          <div style={{
            padding: '8px 12px',
            backgroundColor: '#e6f2ff',
            borderLeft: '3px solid #007AFF',
            borderRadius: '4px'
          }}>
            <p style={{
              margin: '0',
              fontSize: '12px',
              color: '#0066cc'
            }}>
              💡 {classification.razon}
            </p>
          </div>
        )}
      </div>

      {/* Confianza */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '16px',
        fontSize: '12px',
        color: '#666'
      }}>
        <div style={{
          flex: 1,
          height: '4px',
          backgroundColor: '#e0e0e0',
          borderRadius: '2px',
          marginRight: '8px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${Math.round(classification.confianza * 100)}%`,
            backgroundColor: getConfidenceColor(classification.confianza),
            transition: 'width 0.3s ease'
          }} />
        </div>
        <span>{Math.round(classification.confianza * 100)}% seguro</span>
      </div>

      {/* Botones */}
      <div style={{
        display: 'flex',
        gap: '12px'
      }}>
        <button onClick={onConfirm} style={{
          flex: 1,
          padding: '12px',
          backgroundColor: '#34C759',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '15px',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#2caa4a'}
        onMouseLeave={(e) => e.target.style.backgroundColor = '#34C759'}
        >
          ✅ Sí, crear ticket
        </button>
        
        <button onClick={onCorrect} style={{
          flex: 1,
          padding: '12px',
          backgroundColor: '#fff',
          color: '#007AFF',
          border: '2px solid #007AFF',
          borderRadius: '8px',
          fontSize: '15px',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = '#f0f8ff';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = '#fff';
        }}
        >
          ✏️ Corregir
        </button>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

function getPriorityColor(priority) {
  const colors = {
    'critical': '#FF3B30',
    'high': '#FF9500',
    'medium': '#007AFF',
    'low': '#34C759'
  };
  return colors[priority] || '#007AFF';
}

function getConfidenceColor(confidence) {
  if (confidence >= 0.8) return '#34C759';  // Green
  if (confidence >= 0.6) return '#FF9500';  // Orange
  return '#FF3B30';                          // Red
}
