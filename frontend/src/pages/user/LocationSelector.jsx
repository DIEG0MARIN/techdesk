import React from 'react';

/**
 * LocationSelector.jsx
 * Componente para que usuario seleccione su sede/ubicación
 */

const LOCATIONS = [
  { id: 'sapd', name: 'SAPD', icon: '🏢' },
  { id: 'mrp', name: 'MRP', icon: '🏢' },
  { id: 'jorge_ruiz', name: 'Jorge Ruiz', icon: '🏫' },
  { id: 'roberto_jaramillo', name: 'Roberto Jaramillo', icon: '🏫' },
  { id: 'eduardo_palacios', name: 'Eduardo Palacios', icon: '🏫' },
  { id: 'edgar_munoz', name: 'Edgar Muñoz', icon: '🏫' },
  { id: 'ciencias_basicas', name: 'Ciencias Básicas', icon: '🧪' },
  { id: 'remoto', name: 'Acceso Remoto (Online)', icon: '💻' },
  { id: 'otro', name: 'Otro', icon: '❓' },
];

export default function LocationSelector({ onSelect, isLoading }) {
  return (
    <div style={{
      backgroundColor: '#f5f5f5',
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      padding: '16px',
      marginTop: '12px',
      marginBottom: '12px'
    }}>
      <p style={{
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '12px',
        color: '#333'
      }}>
        📍 ¿De qué sede eres?
      </p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '8px'
      }}>
        {LOCATIONS.map(location => (
          <button
            key={location.id}
            onClick={() => onSelect(location.id, location.name)}
            disabled={isLoading}
            style={{
              padding: '10px 12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              backgroundColor: '#fff',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              color: '#333',
              transition: 'all 0.2s',
              opacity: isLoading ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
            onMouseEnter={(e) => !isLoading && (e.target.style.backgroundColor = '#f0f0f0')}
            onMouseLeave={(e) => (e.target.style.backgroundColor = '#fff')}
          >
            <span>{location.icon}</span>
            <span>{location.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
