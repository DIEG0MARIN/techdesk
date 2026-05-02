import React from 'react';

/**
 * MessageBubble.jsx
 * Componente para mostrar un mensaje (usuario, bot o técnico)
 * Estilos estilo WhatsApp/Telegram
 */

export default function MessageBubble({ message, type }) {
  // type: 'user' | 'bot' | 'technician'
  
  const isBot = type === 'bot';
  const isTechnician = type === 'technician';
  const isUser = type === 'user';
  
  let bgColor = '#f0f0f0';  // bot default
  let textColor = '#000';
  let alignment = 'flex-start';  // bot
  let borderRadius = '18px 18px 18px 4px';  // bot
  
  if (isUser) {
    bgColor = '#007AFF';
    textColor = '#fff';
    alignment = 'flex-end';
    borderRadius = '18px 18px 4px 18px';
  } else if (isTechnician) {
    bgColor = '#34C759';  // verde
    textColor = '#fff';
    alignment = 'flex-start';
    borderRadius = '18px 18px 18px 4px';
  }
  
  return (
    <div style={{
      display: 'flex',
      justifyContent: alignment,
      marginBottom: '12px',
      animation: 'slideIn 0.3s ease-out'
    }}>
      <div style={{
        maxWidth: '70%',
        padding: '12px 16px',
        borderRadius: borderRadius,
        backgroundColor: bgColor,
        color: textColor,
        wordWrap: 'break-word',
        fontSize: '14px',
        lineHeight: '1.4',
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
      }}>
        {isTechnician && (
          <div style={{
            fontSize: '12px',
            fontWeight: 'bold',
            marginBottom: '6px',
            opacity: 0.9,
            borderBottom: `1px solid rgba(255,255,255,0.3)`,
            paddingBottom: '6px'
          }}>
            🔧 Técnico de Soporte
          </div>
        )}
        
        {message.content}
        
        <div style={{
          fontSize: '12px',
          marginTop: '6px',
          opacity: 0.7,
          textAlign: 'right'
        }}>
          {message.timestamp && new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
      
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
