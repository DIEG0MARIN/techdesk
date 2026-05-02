import React, { useState } from 'react';
import StarRating from './StarRating';
import './SurveyCard.css';

/**
 * SurveyCard.jsx
 * Tarjeta completa con StarRating + comentario + envío
 */

export default function SurveyCard({ onSubmit, isLoading }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (stars > 0) {
      onSubmit(stars, comment);
    }
  };

  return (
    <div className="survey-card">
      <div className="survey-content">
        <h3 className="survey-title">Tu calificación 📊</h3>
        
        <StarRating onRate={setStars} isLoading={isLoading} />

        {stars > 0 && (
          <div className="survey-comment-section">
            <label htmlFor="survey-comment">
              ¿Quieres dejarnos algún comentario? <span className="optional">(opcional)</span>
            </label>
            <textarea
              id="survey-comment"
              className="survey-textarea"
              placeholder="Tu feedback nos ayuda a mejorar..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={isLoading}
              rows="3"
            />
          </div>
        )}

        {stars > 0 && (
          <button
            className="survey-submit-btn"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Enviando...' : '✅ Enviar calificación'}
          </button>
        )}
      </div>
    </div>
  );
}
