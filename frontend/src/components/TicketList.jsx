import { useState, useEffect } from 'react';
import * as api from '../api/api';

export default function TicketList({ onSelectTicket, onBackHome, onCreateNew }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pendingSurveyTickets = tickets.filter(
    (ticket) => ['closed', 'resolved'].includes(ticket.status) && !ticket.has_rating
  );
  const hasPendingSurvey = pendingSurveyTickets.length > 0;

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await api.getMyTickets();
      setTickets(data || []);
      setError('');
    } catch (err) {
      setError('Error al cargar tickets');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>⏳ Cargando tickets...</div>;
  }

  if (error) {
    return (
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>📋 Mis Tickets ({tickets.length})</h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {onBackHome && (
              <button
                onClick={onBackHome}
                style={{
                  padding: '10px 16px',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                ← Atrás
              </button>
            )}
            {onCreateNew && (
              <button
                onClick={hasPendingSurvey ? undefined : onCreateNew}
                disabled={hasPendingSurvey}
                style={{
                  padding: '10px 16px',
                  background: hasPendingSurvey ? '#93c5fd' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: hasPendingSurvey ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {hasPendingSurvey ? 'Completa encuesta' : '➕ Crear Ticket'}
              </button>
            )}
          </div>
        </div>
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          color: '#991b1b',
          padding: '16px',
          borderRadius: '6px',
          marginBottom: '20px'
        }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>📋 Mis Tickets ({tickets.length})</h2>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {onBackHome && (
            <button
              onClick={onBackHome}
              style={{
                padding: '10px 16px',
                background: '#f3f4f6',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              ← Atrás
            </button>
          )}
          {onCreateNew && (
            <button
              onClick={hasPendingSurvey ? undefined : onCreateNew}
              disabled={hasPendingSurvey}
              style={{
                padding: '10px 16px',
                background: hasPendingSurvey ? '#93c5fd' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: hasPendingSurvey ? 'not-allowed' : 'pointer',
                fontWeight: 'bold'
              }}
            >
              {hasPendingSurvey ? 'Completa encuesta' : '➕ Crear Ticket'}
            </button>
          )}
        </div>
      </div>

      {hasPendingSurvey && (
        <div style={{
          marginBottom: '16px',
          padding: '12px 16px',
          background: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#92400e',
          borderRadius: '6px',
          fontSize: '14px'
        }}>
          Tienes un caso pendiente de encuesta. Ábrelo para ver la conversación y calificarlo.
        </div>
      )}

      {hasPendingSurvey && pendingSurveyTickets.length > 0 && (
        <div style={{
          marginBottom: '20px',
          padding: '16px',
          background: '#fff7ed',
          border: '1px solid #fdba74',
          borderRadius: '8px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#9a3412', fontWeight: 'bold', marginBottom: '4px' }}>
                ENCUESTA PENDIENTE
              </div>
              <div style={{ fontSize: '14px', color: '#7c2d12' }}>
                {pendingSurveyTickets.length === 1
                  ? `El caso #${pendingSurveyTickets[0].id} sigue esperando tu calificación.`
                  : `Tienes ${pendingSurveyTickets.length} casos esperando tu calificación.`}
              </div>
            </div>
            <button
              onClick={() => onSelectTicket(pendingSurveyTickets[0])}
              style={{
                padding: '10px 16px',
                background: '#ea580c',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Completar encuesta
            </button>
          </div>

          {pendingSurveyTickets.length > 1 && (
            <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {pendingSurveyTickets.map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket)}
                  style={{
                    padding: '8px 12px',
                    background: 'white',
                    color: '#9a3412',
                    border: '1px solid #fdba74',
                    borderRadius: '999px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  #{ticket.id} · {ticket.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tickets.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#f9fafb',
          borderRadius: '8px',
          color: '#6b7280'
        }}>
          <p style={{ fontSize: '18px', marginBottom: '20px' }}>No tienes tickets aún</p>
          {onCreateNew && (
            <button
              onClick={hasPendingSurvey ? undefined : onCreateNew}
              disabled={hasPendingSurvey}
              style={{
                background: hasPendingSurvey ? '#93c5fd' : '#3b82f6',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '6px',
                border: 'none',
                cursor: hasPendingSurvey ? 'not-allowed' : 'pointer',
                fontWeight: 'bold'
              }}
            >
              {hasPendingSurvey ? 'Completa encuesta' : '➕ Crear Primer Ticket'}
            </button>
          )}
          {hasPendingSurvey && pendingSurveyTickets.length > 0 && (
            <div style={{ marginTop: '12px', fontSize: '13px', color: '#92400e' }}>
              Primero completa la encuesta del caso #{pendingSurveyTickets[0].id} para abrir nuevos tickets.
            </div>
          )}
        </div>
      ) : (
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <thead>
            <tr style={{ background: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>#</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>Título</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>Categoría</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>Estado</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>Prioridad</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#374151' }}>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket, idx) => (
              <tr
                key={ticket.id}
                onClick={() => onSelectTicket(ticket)}
                style={{
                  borderBottom: '1px solid #e5e7eb',
                  cursor: 'pointer',
                  background: idx % 2 === 0 ? '#ffffff' : '#f9fafb',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#eff6ff'}
                onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? '#ffffff' : '#f9fafb'}
              >
                <td style={{ padding: '12px', color: '#6b7280' }}>#{ticket.id}</td>
                <td style={{ padding: '12px', fontWeight: '500', color: '#1f2937' }}>{ticket.title}</td>
                <td style={{ padding: '12px', color: '#6b7280' }}>{ticket.category_display || ticket.category}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    background: ticket.status === 'open' ? '#dbeafe' : ticket.status === 'assigned' ? '#fef3c7' : ticket.status === 'in_progress' ? '#fed7aa' : '#d1fae5',
                    color: ticket.status === 'open' ? '#1e40af' : ticket.status === 'assigned' ? '#92400e' : ticket.status === 'in_progress' ? '#b45309' : '#065f46'
                  }}>
                    {ticket.status_display || ticket.status}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    background: ticket.priority === 'low' ? '#dcfce7' : ticket.priority === 'medium' ? '#fef08a' : ticket.priority === 'high' ? '#fed7aa' : '#fee2e2',
                    color: ticket.priority === 'low' ? '#166534' : ticket.priority === 'medium' ? '#854d0e' : ticket.priority === 'high' ? '#b45309' : '#991b1b'
                  }}>
                    {ticket.priority_display || ticket.priority}
                  </span>
                </td>
                <td style={{ padding: '12px', color: '#6b7280', fontSize: '12px' }}>
                  {new Date(ticket.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
