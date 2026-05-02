import React, { useState } from 'react';
import './ResolutionModal.css';

/**
 * ResolutionModal.jsx
 * Modal para que el técnico escriba las notas de resolución antes de cerrar un caso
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

export default function ResolutionModal({ ticketId, onConfirm, onCancel }) {
  const [resolutionText, setResolutionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!resolutionText.trim()) {
      alert('Por favor, describe cómo se resolvió el caso');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      // PATCH del ticket con estado 'closed' y resolution_notes
      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'closed',
          resolution_notes: resolutionText.trim()
        })
      });

      if (response.ok) {
        onConfirm(resolutionText.trim());
      } else {
        const errData = await response.json();
        alert(`Error al cerrar el caso: ${errData.error || 'Error desconocido'}`);
      }
    } catch (err) {
      console.error('Error confirming resolution:', err);
      alert(`Error al cerrar el caso: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="resolution-modal-overlay">
      <div className="resolution-modal-box">
        <h3>¿Cómo se resolvió este caso?</h3>
        <p className="resolution-modal-subtitle">
          Ayuda al usuario y a nuestro equipo comprendiendo brevemente cómo resolviste el problema
        </p>
        
        <textarea
          className="resolution-modal-textarea"
          placeholder="Describe brevemente la solución aplicada... (ej: Reinstalé el driver de la impresora, actualizé el software, configuré el acceso...)"
          value={resolutionText}
          onChange={(e) => setResolutionText(e.target.value)}
          rows={5}
          disabled={isSubmitting}
        />

        <div className="resolution-modal-char-count">
          {resolutionText.length} caracteres
        </div>

        <div className="resolution-modal-actions">
          <button
            onClick={handleConfirm}
            disabled={!resolutionText.trim() || isSubmitting}
            className="resolution-btn-primary"
          >
            {isSubmitting ? '⏳ Cerrando...' : '✅ Confirmar y cerrar caso'}
          </button>
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="resolution-btn-secondary"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
