import { useState, useEffect } from 'react';
import TechnicianTicketView from './TechnicianTicketView';

/**
 * TechnicianDashboard.jsx
 * Panel técnico con cola de tickets en tiempo real
 * 
 * Características:
 * 1. Estadísticas en tiempo real (total, abiertos, en progreso, cerrados)
 * 2. Cola de tickets con polling cada 5s
 * 3. Filtros avanzados y búsqueda
 * 4. Indicadores visuales de prioridad y tiempo
 * 5. Panel lateral con info del técnico y permisos
 */

export default function TechnicianDashboard({ onSelectTicket, userName, currentUser }) {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');  // all | open | assigned | in_progress
  const [searchTerm, setSearchTerm] = useState('');
  const [assigningTicketId, setAssigningTicketId] = useState(null);
  
  // NUEVO: Manejo local de selección de ticket y vista
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [view, setView] = useState('list');  // 'list' | 'ticket_detail'

  // Nueva función para seleccionar ticket
  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setView('ticket_detail');
  };

  // Validar props necesarios
  if (!onSelectTicket) {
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
        <p>TechnicianDashboard requiere prop onSelectTicket</p>
        <button onClick={() => window.location.reload()}>Recargar</button>
      </div>
    );
  }

  // Fetch tickets
  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setTickets([]);
        setLoading(false);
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
        console.log('Tickets response:', data);
        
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
        setLoading(false);
      } else {
        console.error('Error response:', response.status);
        setTickets([]);
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setTickets([]);
      setLoading(false);
    }
  };

  // Polling cada 5 segundos
  useEffect(() => {
    fetchTickets();
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  // Filtrar tickets
  useEffect(() => {
    let filtered = tickets;

    // Filtro por estado
    if (filter !== 'all') {
      filtered = filtered.filter(t => t.status === filter);
    }

    // Filtro por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.id.toString().includes(searchTerm)
      );
    }

    // Ordenar: abiertos primero, luego por tiempo
    filtered.sort((a, b) => {
      const statusOrder = { 'open': 0, 'assigned': 1, 'in_progress': 2, 'resolved': 3, 'closed': 4 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });

    setFilteredTickets(filtered);
  }, [tickets, filter, searchTerm]);

  const getStatusColor = (status) => {
    const colors = {
      'open': '#fbbf24',      // amber
      'assigned': '#60a5fa',  // blue
      'in_progress': '#34c759', // green
      'resolved': '#8b5cf6',  // purple
      'closed': '#10b981'     // emerald
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'open': '🆕',
      'assigned': '📋',
      'in_progress': '⚙️',
      'resolved': '✅',
      'closed': '🔒'
    };
    return icons[status] || '❓';
  };

  const getTimeSince = (timestamp) => {
    const now = new Date();
    const then = new Date(timestamp);
    const minutes = Math.floor((now - then) / 60000);
    const hours = Math.floor((now - then) / 3600000);
    
    if (minutes < 1) return 'hace unos seg';
    if (minutes < 60) return `hace ${minutes}m`;
    if (hours < 24) return `hace ${hours}h`;
    return `hace ${Math.floor(hours / 24)}d`;
  };

  // Asignar ticket al técnico actual
  const handleAssignTicket = async (ticketId, e) => {
    e.stopPropagation();
    setAssigningTicketId(ticketId);

    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('No token');

      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'in_progress'
          // assigned_to se asigna automáticamente en el backend basado en request.user
        })
      });

      if (response.ok) {
        // Refrescar la lista y abrir el ticket automáticamente
        const updated = await response.json();
        await new Promise(resolve => setTimeout(resolve, 500));
        await fetchTickets();
        
        // NUEVO: Ir directo al chat del ticket asignado
        setSelectedTicket(updated);
        setView('ticket_detail');
      } else {
        alert('No pudimos asignar el ticket. Intenta de nuevo.');
      }
    } catch (err) {
      console.error('Error assigning ticket:', err);
      alert('Error al asignar el ticket');
    } finally {
      setAssigningTicketId(null);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>⏳ Cargando...</div>;
  }

  // Mostrar vista de ticket si está seleccionado
  if (view === 'ticket_detail' && selectedTicket) {
    return (
      <TechnicianTicketView
        ticketId={selectedTicket.id}
        onBack={() => {
          setView('list');
          setSelectedTicket(null);
          fetchTickets();
        }}
        userName={userName}
      />
    );
  }

  // Vista de lista (por defecto)
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#f3f4f6',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
            🛠️ Panel Técnico
          </h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#6b7280' }}>
            Bienvenido, {userName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{
            background: '#f0fdf4',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '14px',
            color: '#15803d'
          }}>
            🟢 {tickets.filter(t => t.status === 'open').length} en cola
          </div>
          <div style={{
            background: '#fef3c7',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '14px',
            color: '#b45309'
          }}>
            🟡 {tickets.filter(t => t.status === 'assigned' || t.status === 'in_progress').length} en atención
          </div>
          {/* Botón Crear Caso - NUEVO */}
          <button
            onClick={() => alert('Formulario de creación de caso (próximamente)')}
            style={{
              padding: '8px 14px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 'bold',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#059669';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#10b981';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.2)';
            }}
          >
            ➕ Crear caso
          </button>
        </div>
      </div>

      {/* Statistics Panel */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px'
      }}>
        {/* Total */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '20px' }}>📊</span>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>Total</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{tickets.length}</div>
          </div>
        </div>

        {/* Abiertos */}
        <div style={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '20px' }}>🆕</span>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>Abiertos</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {tickets.filter(t => t.status === 'open').length}
            </div>
          </div>
        </div>

        {/* En progreso */}
        <div style={{
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '20px' }}>⚙️</span>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>En progreso</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {tickets.filter(t => t.status === 'in_progress').length}
            </div>
          </div>
        </div>

        {/* Cerrados */}
        <div style={{
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '20px' }}>✅</span>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>Cerrados</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {tickets.filter(t => t.status === 'closed').length}
            </div>
          </div>
        </div>

        {/* Asignados a mi */}
        <div style={{
          background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '20px' }}>📌</span>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>Mis tickets</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {tickets.filter(t => t.assigned_to === currentUser?.id && t.status !== 'closed').length}
            </div>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px',
        display: 'flex',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input
          type="text"
          placeholder="Buscar por #ID, título o descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            fontSize: '14px'
          }}
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { key: 'all', label: 'Todos', icon: '📊' },
            { key: 'open', label: 'Abiertos', icon: '🆕' },
            { key: 'assigned', label: 'Asignados', icon: '📋' },
            { key: 'in_progress', label: 'En progreso', icon: '⚙️' },
            { key: 'resolved', label: 'Resueltos', icon: '✅' },
            { key: 'closed', label: 'Cerrados', icon: '🔒' }
          ].map(btn => (
            <button
              key={btn.key}
              onClick={() => setFilter(btn.key)}
              style={{
                padding: '8px 12px',
                border: filter === btn.key ? '2px solid #2563eb' : '1px solid #d1d5db',
                background: filter === btn.key ? '#dbeafe' : 'white',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: filter === btn.key ? 'bold' : 'normal',
                color: filter === btn.key ? '#1e40af' : '#4b5563'
              }}
            >
              {btn.icon} {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de tickets */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {filteredTickets.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#9ca3af',
            fontSize: '16px'
          }}>
            ✅ ¡No hay tickets! Todo está al día.
          </div>
        ) : (
          filteredTickets.map(ticket => (
            <div
              key={ticket.id}
              onClick={() => handleSelectTicket(ticket)}
              style={{
                background: 'white',
                border: `2px solid ${getStatusColor(ticket.status)}`,
                borderRadius: '8px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr auto',
                gap: '16px',
                alignItems: 'start'
              }}>
                {/* ID y estado */}
                <div style={{
                  background: getStatusColor(ticket.status),
                  color: 'white',
                  padding: '12px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  <div style={{ fontSize: '18px', marginBottom: '4px' }}>
                    {getStatusIcon(ticket.status)}
                  </div>
                  #{ticket.id}
                </div>

                {/* Contenido */}
                <div style={{ minWidth: 0 }}>
                  <h3 style={{
                    margin: '0 0 8px 0',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#1f2937',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {ticket.title}
                  </h3>
                  
                  <p style={{
                    margin: '0 0 8px 0',
                    fontSize: '13px',
                    color: '#6b7280',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {ticket.description}
                  </p>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    fontSize: '12px',
                    color: '#9ca3af'
                  }}>
                    <span>👤 {ticket.user_name || 'Usuario'}</span>
                    <span>📁 {ticket.category || 'Sin clasificar'}</span>
                    <span>{getTimeSince(ticket.created_at)}</span>
                  </div>
                </div>

                {/* Prioridad + Botón Tomar Caso */}
                <div style={{
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  alignItems: 'flex-end'
                }}>
                  <div style={{
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    background: ticket.priority === 'high' ? '#fee2e2' : 
                                ticket.priority === 'urgent' ? '#fecaca' : '#fef3c7',
                    color: ticket.priority === 'high' ? '#991b1b' :
                           ticket.priority === 'urgent' ? '#7c2d12' : '#b45309'
                  }}>
                    {ticket.priority_display || ticket.priority}
                  </div>

                  {/* Botón "Tomar este caso" prominente para abiertos */}
                  {ticket.status === 'open' && (
                    <button
                      onClick={(e) => handleAssignTicket(ticket.id, e)}
                      disabled={assigningTicketId === ticket.id}
                      style={{
                        padding: '10px 14px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 'bold',
                        cursor: assigningTicketId === ticket.id ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                        opacity: assigningTicketId === ticket.id ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (assigningTicketId !== ticket.id) {
                          e.currentTarget.style.background = '#dc2626';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (assigningTicketId !== ticket.id) {
                          e.currentTarget.style.background = '#ef4444';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      {assigningTicketId === ticket.id ? '⏳ Asignando...' : '✋ Tomar este caso'}
                    </button>
                  )}

                  {/* Info de asignación */}
                  {ticket.assignee_name && (
                    <div style={{
                      fontSize: '11px',
                      color: '#4b5563',
                      background: '#f3f4f6',
                      padding: '4px 8px',
                      borderRadius: '4px'
                    }}>
                      Asignado a:<br/>
                      🔧 {ticket.assignee_name}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
