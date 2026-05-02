import React, { useState, useEffect } from 'react';
import ChatPortal from './ChatPortal';
import './UserDashboard.css';

/**
 * UserDashboard.jsx
 * Panel principal para usuarios finales
 * Layout: Chat (izquierda) + Mis Tickets (derecha)
 */

export default function UserDashboard({ userName, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const [error, setError] = useState(null);
  
  // NUEVO: Manejo de selección de ticket existente
  const [activeTicket, setActiveTicket] = useState(null);
  const [showChat, setShowChat] = useState(false);
  
  // NUEVA función para seleccionar un ticket y mostrar su chat
  const handleTicketSelect = (ticket) => {
    setActiveTicket(ticket);
    setShowChat(true);
  };

  // Validar que tenemos props necesarios
  if (!userName || !onLogout) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#f3f4f6',
        color: '#ef4444',
        fontSize: '16px',
        fontFamily: 'system-ui',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <h2>Error de carga</h2>
        <p>UserDashboard requiere props userName y onLogout</p>
        <button onClick={() => window.location.reload()}>Recargar</button>
      </div>
    );
  }

  // Cargar tickets del usuario actual
  const fetchUserTickets = async () => {
    try {
      setIsLoadingTickets(true);
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        console.warn('No token available');
        setTickets([]);
        setIsLoadingTickets(false);
        return;
      }

      const response = await fetch('http://localhost:8000/api/tickets/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('User tickets response:', data);
        
        // Validar y convertir respuesta a array
        let ticketsArray = [];
        if (Array.isArray(data)) {
          ticketsArray = data;
        } else if (data && typeof data === 'object' && Array.isArray(data.results)) {
          ticketsArray = data.results;
        } else if (data && typeof data === 'object') {
          console.warn('Unexpected data format, converting to array:', data);
          ticketsArray = Object.values(data).filter(item => typeof item === 'object');
        }
        
        setTickets(ticketsArray);
      } else if (response.status === 401) {
        console.warn('Token expirado, limpiando...');
        setTickets([]);
      } else {
        console.error('Error response:', response.status);
        setTickets([]);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError('No se pudieron cargar los tickets');
      setTickets([]);
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchUserTickets();
    // Refrescar cada 10 segundos
    const interval = setInterval(fetchUserTickets, 10000);
    return () => clearInterval(interval);
  }, []);

  // Filtrar tickets por estado
  const filteredTickets = selectedStatus === 'all' 
    ? tickets 
    : tickets.filter(t => t.status === selectedStatus);

  const statusColors = {
    open: '#ef4444',        // rojo
    assigned: '#f59e0b',    // ámbar
    in_progress: '#3b82f6', // azul
    closed: '#10b981'       // verde
  };

  const statusLabels = {
    open: 'Abierto',
    assigned: 'Asignado',
    in_progress: 'En progreso',
    closed: 'Cerrado'
  };

  return (
    <div className="user-dashboard">
      {/* Header */}
      <div className="user-dashboard-header">
        <div className="header-title">
          <h1>Bienvenido, {userName}</h1>
          <p>Inicia una conversación o revisa tus tickets</p>
        </div>
        <button 
          onClick={onLogout}
          className="logout-btn"
        >
          🚪 Salir
        </button>
      </div>

      {/* Main Content */}
      <div className="user-dashboard-container">
        {/* Chat - Columna principal */}
        <div className="user-dashboard-chat">
          {userName && (
            <ChatPortal 
              userName={userName} 
              onLogout={onLogout}
              onBackHome={() => setShowChat(false)}
              existingTicket={showChat ? activeTicket : null}
            />
          )}
        </div>

        {/* Sidebar - Mis Tickets */}
        <aside className="user-dashboard-sidebar">
          <div className="sidebar-header">
            <h2>📋 Mis Tickets</h2>
            <span className="ticket-count">{filteredTickets.length}</span>
          </div>

          {/* Filtros de estado */}
          <div className="status-filters">
            <button
              className={`filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('all')}
            >
              Todos
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'open' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('open')}
            >
              Abiertos
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'in_progress' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('in_progress')}
            >
              En progreso
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'closed' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('closed')}
            >
              Cerrados
            </button>
          </div>

          {/* Lista de tickets */}
          <div className="tickets-list">
            {isLoadingTickets ? (
              <div className="loading">Cargando...</div>
            ) : error ? (
              <div className="error">{error}</div>
            ) : filteredTickets.length === 0 ? (
              <div className="empty-state">
                <p>No hay tickets</p>
              </div>
            ) : (
              filteredTickets.map(ticket => (
                <div 
                  key={ticket.id} 
                  className="ticket-item"
                  onClick={() => handleTicketSelect(ticket)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="ticket-header">
                    <span className="ticket-id">#{ticket.id}</span>
                    <span 
                      className="ticket-status"
                      style={{ 
                        backgroundColor: statusColors[ticket.status],
                        color: 'white'
                      }}
                    >
                      {statusLabels[ticket.status] || ticket.status}
                    </span>
                  </div>
                  <h4 className="ticket-title">{ticket.title}</h4>
                  <p className="ticket-date">
                    {new Date(ticket.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Footer con refresh */}
          <button 
            className="refresh-btn"
            onClick={fetchUserTickets}
            disabled={isLoadingTickets}
          >
            {isLoadingTickets ? 'Actualizando...' : '🔄 Actualizar'}
          </button>
        </aside>
      </div>
    </div>
  );
}
