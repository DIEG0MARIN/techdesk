import React from 'react';

/**
 * ConfirmTicket.jsx
 * Pantalla de confirmación cuando ticket se creó exitosamente
 */

export default function ConfirmTicket({ ticketId, onNewTicket }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 20px',
      textAlign: 'center',
      animation: 'popIn 0.5s ease-out'
    }}>
      {/* Checkmark animado */}
      <div style={{
        width: '80px',
        height: '80px',
        backgroundColor: '#34C759',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
        fontSize: '40px',
        animation: 'scaleIn 0.5s ease-out'
      }}>
        ✅
      </div>

      <h2 style={{
        margin: '0 0 12px 0',
        fontSize: '22px',
        fontWeight: '700',
        color: '#333'
      }}>
        ¡Ticket creado!
      </h2>

      <p style={{
        margin: '0 0 24px 0',
        fontSize: '15px',
        color: '#666',
        lineHeight: '1.5'
      }}>
        Tu solicitud ha sido registrada y asignada a nuestro equipo técnico.
        Te notificaremos por Telegram cuando comencemos a trabajar en ella.
      </p>

      {/* ID del ticket */}
      <div style={{
        backgroundColor: '#f0f0f0',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '24px',
        width: '100%',
        maxWidth: '300px'
      }}>
        <p style={{
          margin: '0 0 8px 0',
          fontSize: '12px',
          color: '#999',
          textTransform: 'uppercase',
          fontWeight: '600'
        }}>
          Número de ticket
        </p>
        <p style={{
          margin: '0',
          fontSize: '28px',
          fontWeight: '700',
          color: '#007AFF',
          fontFamily: 'monospace'
        }}>
          #{ticketId}
        </p>
      </div>

      {/* Info adicional */}
      <div style={{
        backgroundColor: '#e6f2ff',
        borderLeft: '3px solid #007AFF',
        borderRadius: '6px',
        padding: '12px 16px',
        marginBottom: '24px',
        width: '100%',
        maxWidth: '300px',
        textAlign: 'left'
      }}>
        <p style={{
          margin: '0',
          fontSize: '13px',
          color: '#0066cc',
          fontWeight: '500'
        }}>
          📱 Recibirás actualizaciones en Telegram<br />
          ⏱️ Tiempo estimado: máximo 24 horas<br />
          🔔 Te avisaremos cuando alguien atienda tu solicitud
        </p>
      </div>

      {/* Botón */}
      <button onClick={onNewTicket} style={{
        padding: '14px 32px',
        backgroundColor: '#007AFF',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
      }}
      onMouseEnter={(e) => e.target.style.backgroundColor = '#0056b3'}
      onMouseLeave={(e) => e.target.style.backgroundColor = '#007AFF'}
      >
        ➕ Crear otro ticket
      </button>

      <style>{`
        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes scaleIn {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
