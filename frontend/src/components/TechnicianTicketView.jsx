import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from '../pages/user/MessageBubble';
import ResolutionModal from './ResolutionModal';
import './TechnicianTicketView.css';

/**
 * TechnicianTicketView.jsx
 * Vista completa del ticket para técnico
 * - Panel izquierdo: info del ticket
 * - Panel derecho: chat completo con el usuario
 * - Controles de estado
 */

async function refreshAccessToken() {
  try {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      const accessToken = localStorage.getItem('access_token');
      if (!accessToken) throw new Error('No tokens available');
      return accessToken;
    }

    const response = await fetch('http://localhost:8000/api/auth/refresh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken })
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      return data.access;
    }
  } catch (err) {
    console.error('Error refrescando token:', err);
    return null;
  }
}

export default function TechnicianTicketView({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [showResolutionModal, setShowResolutionModal] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const isChatLocked = ['closed', 'resolved'].includes(ticket?.status);
  const isFullyClosed = ticket?.status === 'closed';
  const canCloseAfterSurvey = ticket?.status === 'resolved' && ticket?.has_rating === true;
  const canMarkResolved = ['open', 'assigned', 'in_progress'].includes(ticket?.status);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cargar ticket
  useEffect(() => {
    const loadTicket = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) throw new Error('No token');

        const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setTicket(data);
          
          if (data.messages) {
            setMessages(data.messages.map(m => ({
              type: m.sender === 'user' ? 'user' : (m.sender === 'technician' ? 'technician' : 'bot'),
              content: m.text,
              timestamp: new Date(m.created_at),
              sender_display: m.sender_display
            })));
          }
        }
      } catch (err) {
        console.error('Error loading ticket:', err);
        setError('No pudimos cargar el ticket');
      } finally {
        setIsLoading(false);
      }
    };

    if (ticketId) loadTicket();
  }, [ticketId]);

  // Polling de mensajes
  useEffect(() => {
    if (!ticketId || !ticket) return;

    const pollMessages = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;

        const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/messages/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const newMessages = await response.json();
          setMessages(newMessages.map(m => ({
            type: m.sender === 'user' ? 'user' : (m.sender === 'technician' ? 'technician' : 'bot'),
            content: m.text,
            timestamp: new Date(m.created_at),
            sender_display: m.sender_display
          })));
        }

        const ticketResponse = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (ticketResponse.ok) {
          const updatedTicket = await ticketResponse.json();
          setTicket(updatedTicket);
        }
      } catch (err) {
        console.error('Error polling:', err);
      }
    };

    const interval = setInterval(pollMessages, 3000);
    return () => clearInterval(interval);
  }, [ticketId, ticket]);

  // Enviar mensaje
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const text = messageInput;
    setMessageInput('');
    setIsUpdating(true);

    try {
      const token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/messages/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) throw new Error('Error sending message');

      setTimeout(() => {
        fetch(`http://localhost:8000/api/tickets/${ticketId}/messages/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
          .then(r => r.json())
          .then(msgs => {
            setMessages(msgs.map(m => ({
              type: m.sender === 'user' ? 'user' : 'technician',
              content: m.text,
              timestamp: new Date(m.created_at),
              sender_display: m.sender_display
            })));
          });
      }, 300);

      setIsUpdating(false);
    } catch (err) {
      console.error('Error:', err);
      setError('No pudimos enviar el mensaje');
      setIsUpdating(false);
    }
  };

  // Cambiar estado
  const handleStatusChange = async (newStatus) => {
    if (isFullyClosed) {
      return;
    }

    // Si el nuevo status es 'closed', mostrar modal primero
    if (newStatus === 'closed') {
      if (!canCloseAfterSurvey) {
        setError('Primero espera la encuesta del usuario para cerrar este caso.');
        return;
      }
      setShowResolutionModal(true);
      return;
    }

    setIsUpdating(true);
    setError(null);

    try {
      const token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        const updated = await response.json();
        setTicket(updated);
      } else {
        throw new Error('No pudimos actualizar el estado');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      setError('No pudimos actualizar el estado del ticket');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>⏳ Cargando...</div>;
  }

  if (!ticket) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Error al cargar</div>;
  }

  return (
    <div className="technician-ticket-view">
      <div className="ttv-header">
        <button onClick={onBack} style={{ padding: '8px 12px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          ← Atrás
        </button>
        <h2 style={{ margin: '0 0 0 12px', flex: 1 }}>🎫 Ticket #{ticket.id}</h2>
      </div>

      <div className="ttv-container">
        {/* Sidebar */}
        <div className="ttv-sidebar">
          <div className="ttv-section">
            <button
              onClick={() => setShowDetails(prev => !prev)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                border: '1px solid #dbeafe',
                borderRadius: '8px',
                background: '#eff6ff',
                cursor: 'pointer',
                fontWeight: '700',
                color: '#0f172a'
              }}
            >
              <span>📋 Detalles del caso</span>
              <span>{showDetails ? '▾' : '▸'}</span>
            </button>
            {showDetails && (
              <div style={{ marginTop: '12px' }}>
                <div className="ttv-info-row">
                  <label>Estado:</label>
                  <strong style={{ color: '#2563eb' }}>{ticket.status_display || ticket.status}</strong>
                </div>
                <div className="ttv-info-row">
                  <label>Usuario:</label>
                  <strong>{ticket.user_info?.first_name || 'Usuario'}</strong>
                </div>
                <div className="ttv-info-row">
                  <label>Ubicación:</label>
                  <span>{ticket.location || 'N/A'}</span>
                </div>
                <div className="ttv-info-row">
                  <label>Prioridad:</label>
                  <span>{ticket.priority_display || ticket.priority}</span>
                </div>
                {ticket.resolution_notes && (
                  <div className="ttv-info-row" style={{ alignItems: 'flex-start' }}>
                    <label>Solución:</label>
                    <span style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{ticket.resolution_notes}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ttv-section">
            <h3>📝 Descripción</h3>
            <p style={{ margin: '0', fontSize: '13px', lineHeight: '1.5', color: '#4b5563' }}>
              {ticket.description}
            </p>
          </div>

          <div className="ttv-section">
            <h3>🎮 Acciones</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button className="ttv-action-btn progress" onClick={() => handleStatusChange('in_progress')} disabled={ticket.status === 'in_progress' || isUpdating || isChatLocked}>
                ⚙️ En Progreso
              </button>
              <button className="ttv-action-btn resolved" onClick={() => handleStatusChange('resolved')} disabled={isUpdating || !canMarkResolved}>
                ✅ Resuelto
              </button>
              <button className="ttv-action-btn closed" onClick={() => handleStatusChange('closed')} disabled={isUpdating || isFullyClosed || !canCloseAfterSurvey}>
                🔒 Cerrar con solución
              </button>
            </div>
            {ticket?.status === 'resolved' && !ticket?.has_rating && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '6px', padding: '10px' }}>
                El usuario aún debe completar la encuesta. Cuando lo haga, podrás cerrar el caso con las notas de solución.
              </div>
            )}
            {canCloseAfterSurvey && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: '#166534', background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '10px' }}>
                La encuesta ya fue completada. Puedes cerrar el caso y dejar registrada la solución.
              </div>
            )}
          </div>

          {error && <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '6px', padding: '12px', fontSize: '12px', color: '#991b1b' }}>{error}</div>}
        </div>

        {/* Chat */}
        <div className="ttv-chat">
          <div className="ttv-messages">
            {/* Resumen del problema al inicio */}
            {ticket && (
              <div style={{ background: '#f0f9ff', border: '2px solid #0ea5e9', borderRadius: '8px', padding: '16px', marginBottom: '16px', display: 'flex', gap: '12px' }}>
                <div style={{ fontSize: '24px' }}>📋</div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#0c4a6e' }}>Resumen del Problema</p>
                  <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#1e40af' }}>{ticket.description}</p>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#0369a1' }}>
                    {ticket.category && <span>📁 {ticket.category}</span>}
                    {ticket.location && <span>📍 {ticket.location}</span>}
                    {ticket.priority && <span>⚡ Prioridad: {ticket.priority}</span>}
                  </div>
                </div>
              </div>
            )}

            {messages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>No hay mensajes</div>
            ) : (
              messages.map((msg, idx) => <MessageBubble key={idx} message={msg} type={msg.type} />)
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ttv-input-area">
            <textarea 
              ref={textareaRef} 
              value={messageInput} 
              onChange={(e) => setMessageInput(e.target.value)} 
              onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }} 
              placeholder={isChatLocked ? "🔒 Caso bloqueado - Solo lectura" : "Responde al usuario..."} 
              disabled={isUpdating || isChatLocked} 
              rows={1} 
            />
            <button onClick={handleSendMessage} disabled={isUpdating || !messageInput.trim() || isChatLocked} className="ttv-send-btn">{isUpdating ? '⏳' : '📤'}</button>
          </div>

          {/* Botones de sugerencia rápida - solo si caso NO está cerrado */}
          {!messageInput.trim() && !isChatLocked && (
            <div style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap', borderTop: '1px solid #e5e7eb', backgroundColor: '#fafbfc' }}>
              <button 
                onClick={() => setMessageInput('Buenos días. ¿En qué puedo ayudarte?')}
                style={{ padding: '6px 12px', fontSize: '12px', background: '#dbeafe', border: '1px solid #bfdbfe', borderRadius: '4px', cursor: 'pointer', color: '#0c4a6e' }}
              >
                👋 Buenos días
              </button>
              <button 
                onClick={() => setMessageInput('Bienvenido a soporte. Voy a ayudarte con tu caso.')}
                style={{ padding: '6px 12px', fontSize: '12px', background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '4px', cursor: 'pointer', color: '#166534' }}
              >
                🎯 Bienvenido 
              </button>
              <button 
                onClick={() => setMessageInput('Mi nombre es ')}
                style={{ padding: '6px 12px', fontSize: '12px', background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '4px', cursor: 'pointer', color: '#92400e' }}
              >
                🤝 Mi nombre es...
              </button>
            </div>
          )}
        </div>
      </div>

      {/* NUEVO: Modal de resolución */}
      {showResolutionModal && (
        <ResolutionModal
          ticketId={ticketId}
          onConfirm={() => {
            setShowResolutionModal(false);
            // Refrescar ticket después de cerrarlo para actualizar status
            const refreshTicket = async () => {
              try {
                const token = localStorage.getItem('access_token');
                if (!token) throw new Error('No token');

                const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                  const updatedTicket = await response.json();
                  setTicket(updatedTicket);
                }
              } catch (err) {
                console.error('Error refrescando ticket:', err);
              }
            };

            // Refrescar después de 300ms, luego volver al panel
            setTimeout(() => {
              refreshTicket();
              setTimeout(() => {
                onBack();
              }, 200);
            }, 300);
          }}
          onCancel={() => setShowResolutionModal(false)}
        />
      )}
    </div>
  );
}
