import { useState, useEffect } from 'react';
import * as api from '../api/api';

export default function TicketDetail({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTicketDetail();
  }, [ticketId]);

  const fetchTicketDetail = async () => {
    setLoading(true);
    try {
      const data = await api.getTicketDetail(ticketId);
      setTicket(data);
      setError('');
    } catch (err) {
      setError('Error al cargar ticket');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>⏳ Cargando...</div>;
  }

  if (error || !ticket) {
    return (
      <div>
        <button 
          onClick={onBack}
          style={{
            background: '#6b7280',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            marginBottom: '20px'
          }}
        >
          ← Volver
        </button>
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          color: '#991b1b',
          padding: '16px',
          borderRadius: '6px'
        }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <button 
        onClick={onBack}
        style={{
          background: 'transparent',
          color: '#3b82f6',
          padding: '8px 0',
          border: 'none',
          cursor: 'pointer',
          fontSize: '14px',
          marginBottom: '20px',
          fontWeight: '500'
        }}
      >
        ← Volver a Tickets
      </button>

      <div style={{
        background: 'white',
        borderRadius: '8px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
              Ticket #{ticket.id}
            </h1>
            <h2 style={{ fontSize: '20px', color: '#6b7280' }}>{ticket.title}</h2>
          </div>
          <span style={{
            padding: '6px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            background: ticket.status === 'open' ? '#dbeafe' : ticket.status === 'assigned' ? '#fef3c7' : ticket.status === 'in_progress' ? '#fed7aa' : '#d1fae5',
            color: ticket.status === 'open' ? '#1e40af' : ticket.status === 'assigned' ? '#92400e' : ticket.status === 'in_progress' ? '#b45309' : '#065f46'
          }}>
            {ticket.status_display || ticket.status}
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          marginBottom: '20px',
          paddingBottom: '20px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div>
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '4px' }}>CATEGORÍA</p>
            <p style={{ fontSize: '16px', color: '#1f2937' }}>{ticket.category_display || ticket.category}</p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '4px' }}>PRIORIDAD</p>
            <p style={{ fontSize: '16px', color: '#1f2937' }}>
              {ticket.priority === 'low' ? '🟢 Baja' : ticket.priority === 'medium' ? '🟡 Media' : ticket.priority === 'high' ? '🔴 Alta' : '🔴🔴 Urgente'}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '4px' }}>CREADO</p>
            <p style={{ fontSize: '14px', color: '#1f2937' }}>{new Date(ticket.created_at).toLocaleDateString()}</p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '4px' }}>ASIGNADO A</p>
            <p style={{ fontSize: '14px', color: '#1f2937' }}>
              {ticket.assigned_to_name || 'Sin asignar'}
            </p>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '8px' }}>DESCRIPCIÓN</p>
          <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
            {ticket.description}
          </p>
        </div>

        {ticket.updates && ticket.updates.length > 0 && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>📝 Actualizaciones</h3>
            <div style={{ background: '#f9fafb', borderRadius: '6px', padding: '16px' }}>
              {ticket.updates.map((update, idx) => (
                <div key={idx} style={{ marginBottom: idx < ticket.updates.length - 1 ? '16px' : '0', paddingBottom: '16px', borderBottom: idx < ticket.updates.length - 1 ? '1px solid #e5e7eb' : 'none' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                    {update.updated_by_name || 'Sistema'} • {new Date(update.created_at).toLocaleDateString()}
                  </p>
                  <p style={{ fontSize: '14px', color: '#1f2937', fontWeight: '500', marginBottom: '4px' }}>
                    {update.message}
                  </p>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>
                    Estado: <strong>{update.status_display || update.status}</strong>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
