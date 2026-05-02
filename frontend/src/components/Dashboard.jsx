import { useState, useEffect } from 'react';
import * as api from '../api/api';

export default function Dashboard({ onViewTickets }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
      setError('');
    } catch (err) {
      setError('Error al cargar estadísticas');
      console.error('Error:', err);
      // Usar datos de ejemplo si falla la API
      setStats({
        total_tickets: 12,
        open_tickets: 5,
        in_progress_tickets: 3,
        closed_tickets: 4,
        urgent_tickets: 2
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>⏳ Cargando dashboard...</div>;
  }

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <div
      onClick={onClick}
      style={{
        background: 'white',
        borderRadius: '8px',
        padding: '20px',
        textAlign: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.2s, box-shadow 0.2s',
        border: `3px solid ${color}`
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.15)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        }
      }}
    >
      <p style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</p>
      <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '4px' }}>
        {title}
      </p>
      <p style={{ fontSize: '32px', fontWeight: 'bold', color }}>{value}</p>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>👋 Bienvenido al Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '30px' }}>Resumen de tus tickets y actividad reciente</p>

      {error && (
        <div style={{
          background: '#fef3c7',
          border: '1px solid #fcd34d',
          color: '#92400e',
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '20px',
          fontSize: '14px'
        }}>
          ℹ️ Mostrando datos de ejemplo
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <StatCard 
          title="Total Tickets"
          value={stats?.total_tickets || 0}
          icon="📊"
          color="#3b82f6"
          onClick={onViewTickets}
        />
        <StatCard 
          title="Abiertos"
          value={stats?.open_tickets || 0}
          icon="🆕"
          color="#6366f1"
          onClick={onViewTickets}
        />
        <StatCard 
          title="En Progreso"
          value={stats?.in_progress_tickets || 0}
          icon="⚙️"
          color="#f59e0b"
        />
        <StatCard 
          title="Cerrados"
          value={stats?.closed_tickets || 0}
          icon="✅"
          color="#10b981"
        />
        <StatCard 
          title="Urgentes"
          value={stats?.urgent_tickets || 0}
          icon="🔴"
          color="#ef4444"
        />
      </div>

      <div style={{
        background: 'white',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '30px'
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>📌 Acciones Rápidas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <button
            onClick={onViewTickets}
            style={{
              background: '#3b82f6',
              color: 'white',
              padding: '12px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            📋 Ver Todos los Tickets
          </button>
          <button
            style={{
              background: '#10b981',
              color: 'white',
              padding: '12px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            ➕ Crear Nuevo Ticket
          </button>
        </div>
      </div>

      <div style={{
        background: '#f0f9ff',
        border: '1px solid #7dd3fc',
        borderRadius: '8px',
        padding: '16px'
      }}>
        <p style={{ fontSize: '14px', color: '#0369a1', margin: '0' }}>
          💡 <strong>Tip:</strong> Haz clic en las tarjetas de estadísticas para filtrar tickets por estado
        </p>
      </div>
    </div>
  );
}
