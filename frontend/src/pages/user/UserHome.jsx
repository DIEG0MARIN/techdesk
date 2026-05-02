import React from 'react';

/**
 * UserHome.jsx
 * Página principal para usuarios regulares
 * Opciones: Ver mis tickets o Crear nuevo
 */

export default function UserHome({ userName, pendingSurveyTicket, onOpenPendingSurvey, onViewTickets, onCreateNew }) {
  const hasPendingSurvey = !!pendingSurveyTicket;
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
        textAlign: 'center'
      }}>
        {/* Header */}
        <h1 style={{
          margin: '0 0 12px 0',
          fontSize: '32px',
          fontWeight: '700',
          color: '#333'
        }}>
          👋 Hola {userName || 'bienvenido'}
        </h1>
        
        <p style={{
          margin: '0 0 32px 0',
          fontSize: '16px',
          color: '#666',
          lineHeight: '1.5'
        }}>
          {hasPendingSurvey
            ? 'Tienes un caso pendiente por calificar.'
            : '¿Qué necesitas hacer hoy?'}
        </p>

        {hasPendingSurvey && (
          <div style={{
            marginBottom: '20px',
            padding: '16px',
            borderRadius: '12px',
            background: '#fff7ed',
            border: '1px solid #fdba74',
            textAlign: 'left'
          }}>
            <div style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#9a3412',
              marginBottom: '6px'
            }}>
              ENCUESTA PENDIENTE
            </div>
            <div style={{
              fontSize: '15px',
              color: '#7c2d12',
              marginBottom: '12px',
              lineHeight: '1.5'
            }}>
              Tienes el caso #{pendingSurveyTicket.id} esperando tu calificación. Ábrelo para ver la conversación y completar la encuesta.
            </div>
            <button
              onClick={onOpenPendingSurvey}
              style={{
                padding: '12px 16px',
                backgroundColor: '#ea580c',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                width: '100%'
              }}
            >
              Completar encuesta
            </button>
          </div>
        )}

        {/* Opciones */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Opción 1: Crear nuevo ticket */}
          <button
            onClick={hasPendingSurvey ? undefined : onCreateNew}
            disabled={hasPendingSurvey}
            style={{
            padding: '16px 24px',
            backgroundColor: hasPendingSurvey ? '#93c5fd' : '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: hasPendingSurvey ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            minHeight: '56px'
          }}
          onMouseEnter={(e) => {
            if (hasPendingSurvey) return;
            e.target.style.backgroundColor = '#5568d3';
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = hasPendingSurvey ? '#93c5fd' : '#667eea';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
          >
            <span style={{ fontSize: '20px' }}>➕</span>
            <span>{hasPendingSurvey ? 'Completa encuesta primero' : 'Crear nuevo ticket'}</span>
          </button>

          {/* Opción 2: Ver mis tickets */}
          <button onClick={onViewTickets} style={{
            padding: '16px 24px',
            backgroundColor: '#f0f0f0',
            color: '#333',
            border: '2px solid #667eea',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            minHeight: '56px'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#e8e8ff';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#f0f0f0';
            e.target.style.transform = 'translateY(0)';
          }}
          >
            <span style={{ fontSize: '20px' }}>📋</span>
            <span>Ver mis tickets</span>
          </button>
        </div>

        {/* Info cards */}
        <div style={{
          marginTop: '32px',
          paddingTop: '32px',
          borderTop: '1px solid #eee',
          display: 'flex',
          gap: '12px'
        }}>
          <div style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px'
          }}>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#667eea',
              marginBottom: '4px'
            }}>
              ⚡
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666'
            }}>
              Rápido y fácil
            </div>
          </div>

          <div style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px'
          }}>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#667eea',
              marginBottom: '4px'
            }}>
              🤖
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666'
            }}>
              IA automática
            </div>
          </div>

          <div style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px'
          }}>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#667eea',
              marginBottom: '4px'
            }}>
              🔔
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666'
            }}>
              Notificaciones
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
