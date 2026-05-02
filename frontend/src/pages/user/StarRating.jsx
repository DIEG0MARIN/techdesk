import React, { useState } from 'react';
import './StarRating.css';

/**
 * StarRating.jsx
 * Componente 5 estrellas clickeable con efectos hover
 */

export default function StarRating({ onRate, isLoading }) {
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);

  const handleClick = (stars) => {
    setSelected(stars);
    onRate(stars);
  };

  return (
    <div className="star-rating-container">
      <div className="stars">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            className={`star ${star <= (hovered || selected) ? 'active' : ''}`}
            onClick={() => handleClick(star)}
            onMouseEnter={() => !isLoading && setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            disabled={isLoading}
            aria-label={`${star} stars`}
          >
            ★
          </button>
        ))}
      </div>
      {selected > 0 && (
        <div className="rating-label">
          {selected === 1 && 'Muy insatisfecho'}
          {selected === 2 && 'Insatisfecho'}
          {selected === 3 && 'Neutral'}
          {selected === 4 && 'Satisfecho'}
          {selected === 5 && '¡Muy satisfecho!'}
        </div>
      )}
    </div>
  );
}
