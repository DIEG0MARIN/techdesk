import React from 'react';
import './LocationButtons.css';

/**
 * LocationButtons.jsx
 * Botones de ubicación/sede para que usuario seleccione dónde está
 * 
 * 8 opciones: SAPD, MRP, Jorge Ruiz, Roberto Jaramillo, 
 *             Eduardo Palacios, Edgar Muñoz, Ciencias Básicas, Otro
 */

const LOCATIONS = [
  { value: 'Edificio SAPD', label: 'Edificio SAPD', emoji: '🏢' },
  { value: 'ED. MRP', label: 'ED. MRP', emoji: '🏢' },
  { value: 'ED. JORGE RUIZ', label: 'ED. JORGE RUIZ', emoji: '🏫' },
  { value: 'ED. ROBERTO JARAMILLO', label: 'ED. ROBERTO JARAMILLO', emoji: '🏫' },
  { value: 'ED. EDUARDO PALACIOS', label: 'ED. EDUARDO PALACIOS', emoji: '🏫' },
  { value: 'ED. EDGAR MUÑOZ', label: 'ED. EDGAR MUÑOZ', emoji: '🏫' },
  { value: 'ED. CIENCIAS BASICAS', label: 'ED. CIENCIAS BASICAS', emoji: '🧪' },
  { value: 'Otro', label: 'Otro / Acceso Remoto', emoji: '💻' },
];

export default function LocationButtons({ onSelect, isLoading }) {
  return (
    <div className="location-buttons-container">
      <div className="location-buttons-grid">
        {LOCATIONS.map(location => (
          <button
            key={location.value}
            className="location-btn"
            onClick={() => onSelect(location.value, location.label)}
            disabled={isLoading}
            title={location.label}
          >
            <span className="location-emoji">{location.emoji}</span>
            <span className="location-name">{location.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
