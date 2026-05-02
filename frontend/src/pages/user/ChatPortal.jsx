import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import LocationButtons from './LocationButtons';
import SurveyCard from './SurveyCard';
import './ChatPortal.css';

/**
 * ChatPortal.jsx - NUEVO FLUJO CONVERSACIONAL
 * 
 * Máquina de estados:
 * greeting → asking_problem → classifying → asking_location → creating_ticket
 *   → waiting_technician → in_chat → survey → done
 * 
 * El bot ESPERA respuesta del usuario antes de avanzar estado (excepto polling)
 */

// Función auxiliar para refrescar token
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
    } else {
      throw new Error('Token refresh failed');
    }
  } catch (err) {
    console.error('Error refrescando token:', err);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/';
    return null;
  }
}

// Detectar si texto es saludo
const isGreeting = (text) => {
  const patterns = [
    /^(hola|buenos\s+días|buenos\s+dias|buenas\s+noches|hi|hey|buenos|buenas)/i,
    /^(¿hola\?|¿qué\s+tal\?|que\s+tal)/i,
  ];
  return patterns.some(p => p.test(text.trim()));
};

// Extraer nombre del texto (heurístico simple)
const extractName = (text) => {
  // Si es "Soy Juan" o "Me llamo Juan" → extraer Juan
  const match = text.match(/(?:soy|me llamo|mi nombre es?)\s+([a-záéíóú]+)/i);
  if (match) return match[1];
  
  // Si es "Hola, Juan" → extraer Juan
  const match2 = text.match(/[\w]+,\s+([a-záéíóú]+)/i);
  if (match2) return match2[1];
  
  // Si empieza con palabra (probablemente nombre) → extraer
  const match3 = text.match(/^([a-záéíóú]+)[\s,]*/i);
  if (match3 && match3[1].length > 2) return match3[1];
  
  return null;
};

export default function ChatPortal({ userName, onLogout, onBackHome, existingTicket }) {
  // Estados principales
  const [stage, setStage] = useState('greeting');
  // Stages: greeting | asking_problem | classifying | asking_location | 
  //         creating_ticket | waiting_technician | in_chat | survey | done
  
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Datos de conversación
  const [, setUserFullName] = useState(userName || '');
  const [userProblem, setUserProblem] = useState('');
  const [, setSelectedLocation] = useState(null);
  const [, setSelectedLocationName] = useState('');
  
  // Datos de ticket
  const [ticketId, setTicketId] = useState(null);
  const [ticketStatus, setTicketStatus] = useState(null);
  const [ticketAssignee, setTicketAssignee] = useState(null);
  
  // Survey
  const [, setRating] = useState(0);
  const [, setSurveyComment] = useState('');
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const showSurvey = ['closed', 'resolved'].includes(ticketStatus) && !['done'].includes(stage);
  const isSurveyPending = ['closed', 'resolved'].includes(ticketStatus) && !['done'].includes(stage);
  const isCaseFinalized = ['closed', 'resolved'].includes(ticketStatus) && stage === 'done';

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // PASO UNO: Saludo inicial
  useEffect(() => {
    if (stage === 'greeting' && messages.length === 0) {
      const initGreeting = async () => {
        const token = await refreshAccessToken();
        if (!token) {
          setError('Sesión expirada. Por favor, inicia sesión de nuevo.');
          return;
        }

        // Si el usuario ya está logueado (tiene userName), saludar por nombre
        if (userName) {
          const greeting = {
            type: 'bot',
            content: `¡Hola ${userName}! 👋 Bienvenido al soporte técnico de la universidad.\nSoy TechBot, tu asistente de soporte TI.\n¿Cuál es el problema que tienes hoy?`,
            timestamp: new Date()
          };
          setMessages([greeting]);
          setUserFullName(userName);
          setStage('asking_problem'); // Saltar directamente a pedirle el problema
        } else {
          // Si no está logueado, preguntar el nombre
          const greeting = {
            type: 'bot',
            content: '¡Hola! 👋 Bienvenido al soporte técnico de la universidad.\nSoy TechBot, tu asistente de soporte TI.\n¿Cómo te llamas?',
            timestamp: new Date()
          };
          setMessages([greeting]);
        }
      };

      initGreeting();
    }
  }, [stage, messages.length, userName]);

  // NUEVO: Detectar cuando se selecciona un ticket existente
    useEffect(() => {
      if (!existingTicket) return;
      
      const loadExistingTicket = async () => {
        try {
          const token = localStorage.getItem('access_token');
          if (!token) return;
          
          // Traer el ticket más reciente antes de decidir el estado visual
          const detailResponse = await fetch(
            `http://localhost:8000/api/tickets/${existingTicket.id}/`,
            { headers: { 'Authorization': `Bearer ${token}` } }
          );

          const freshTicket = detailResponse.ok ? await detailResponse.json() : existingTicket;
          
          // Establecer el ticketId
          setTicketId(freshTicket.id || existingTicket.id);
          
          // Determinar el stage según el status del ticket
          const stage_map = {
            'open': freshTicket.assigned_to ? 'in_chat' : 'waiting_technician',
            'assigned': 'waiting_technician',
            'in_progress': 'in_chat',
            'closed': freshTicket.has_rating ? 'done' : 'survey',
            'resolved': freshTicket.has_rating ? 'done' : 'survey'
          };
          const newStage = stage_map[freshTicket.status] || 'waiting_technician';
          setStage(newStage);
        
        // Cargar historial de mensajes del ticket
        const response = await fetch(
            `http://localhost:8000/api/tickets/${freshTicket.id || existingTicket.id}/messages/`,
            { headers: { 'Authorization': `Bearer ${token}` } }
          );
          
          if (response.ok) {
            const msgs = await response.json();
          const formattedMsgs = msgs.map(m => ({
            type: m.sender === 'user' ? 'user' : (m.sender === 'technician' ? 'technician' : 'bot'),
              content: m.text,
              timestamp: new Date(m.created_at),
              sender_display: m.sender_display
            }));
            setMessages(formattedMsgs);
            setTicketStatus(freshTicket.status);
          }
        } catch (err) {
          console.error('Error loading existing ticket:', err);
        }
      };
    
    loadExistingTicket();
  }, [existingTicket]);

  // Polling: cuando estamos esperando técnico o en chat
  useEffect(() => {
    if (!['waiting_technician', 'in_chat'].includes(stage) || !ticketId) return;

    const pollMessages = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;

        const response = await fetch(
          `http://localhost:8000/api/tickets/${ticketId}/messages/`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );

        if (response.ok) {
          const newMessages = await response.json();
          
          // Actualizar mensajes
          setMessages(prev => {
            const msgIds = new Set(prev.map(m => `${m.type}_${m.timestamp?.getTime()}`));
            const fresh = newMessages
              .filter(m => !msgIds.has(`${m.sender}_${new Date(m.created_at).getTime()}`))
              .map(m => ({
                type: m.sender === 'user' ? 'user' : (m.sender === 'technician' ? 'technician' : 'bot'),
                content: m.text,
                timestamp: new Date(m.created_at),
                sender_display: m.sender_display
              }));
            
            return prev.concat(fresh);
          });

          // Detectar cambio de estado: técnico asignado
          const response2 = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response2.ok) {
            const ticket = await response2.json();
            setTicketStatus(ticket.status);
            
            if (ticket.status === 'in_progress' && stage === 'waiting_technician') {
              const assigneeName = ticket.assigned_to_username || ticket.assigned_to;
              setTicketAssignee(assigneeName);
              setStage('in_chat');
              
              // Mostrar notificación
              const notif = {
                type: 'bot',
                content: `¡Buenas noticias! ${assigneeName || 'Un técnico'} ya tomó tu caso y pronto estará contigo. 👨‍💻`,
                timestamp: new Date()
              };
              setMessages(prev => [...prev, notif]);
            }

            // Detectar cuando técnico resuelve
            if (['closed', 'resolved'].includes(ticket.status) && !['survey', 'done'].includes(stage)) {
              setStage('survey');
              const surveyMsg = {
                type: 'bot',
                content: '¡Tu caso ha sido resuelto! 🎉\n\nNos importa mucho tu opinión.\n¿Cómo calificarías la atención recibida?',
                timestamp: new Date()
              };
              setMessages(prev => [...prev, surveyMsg]);
            }
          }
        }
      } catch (err) {
        console.error('Error polling:', err);
      }
    };

    // Poll inmediatamente y luego cada 3 segundos
    pollMessages();
    const interval = setInterval(pollMessages, 3000);
    return () => clearInterval(interval);
  }, [stage, ticketId]);

  // Manejar envío de mensaje
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue('');
    setIsLoading(true);
    setError(null);

    // Agregar mensaje del usuario
    const userMsg = {
      type: 'user',
      content: userText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      let token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      // ===== STAGE: greeting =====
      // Usuario responde al saludo " Con quién tengo el gusto?"
      if (stage === 'greeting') {
        if (isGreeting(userText)) {
          const response = {
            type: 'bot',
            content: '¡Hola! 😊 Soy TechBot. Cuéntame en una frase qué problema tienes y te ayudo paso a paso.',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, response]);
          setStage('asking_problem');
          setIsLoading(false);
          return;
        }

        // Extraer nombre si es posible
        const extractedName = extractName(userText);
        const finalName = extractedName || userText.split(/[\s,]+/)[0];
        
        setUserFullName(finalName);

        const response = {
          type: 'bot',
          content: `¡Mucho gusto, ${finalName}! 😊 Estoy aquí para ayudarte.\n\nCuéntame, ¿qué problema estás teniendo con tu equipo o sistema?`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, response]);
        setStage('asking_problem');
        setIsLoading(false);
        return;
      }

      // ===== STAGE: asking_problem =====
      // Usuario describe el problema
      if (stage === 'asking_problem') {
        if (isGreeting(userText)) {
          const friendlyReply = {
            type: 'bot',
            content: '¡Hola de nuevo! 😊 Ahora sí, cuéntame qué problema estás teniendo y seguimos con los botones de sede.',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, friendlyReply]);
          setIsLoading(false);
          return;
        }

        setUserProblem(userText);

        // Mostrar cargando
        const loadingMsg = {
          type: 'bot',
          content: 'Perfecto, un momento mientras organizo tu caso... ⏳',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, loadingMsg]);
        setStage('classifying');

        // Pequeña pausa para efecto visual
        setTimeout(() => {
          const nextMsg = {
            type: 'bot',
            content: 'Listo. Ahora solo dime desde qué edificio o sede nos contactas.',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, nextMsg]);
          setStage('asking_location');
          setIsLoading(false);
        }, 1500);
        return;
      }

      // ===== STAGE: waiting_technician / in_chat =====
      // Usuario envía mensaje en ticket activo
      if (['waiting_technician', 'in_chat'].includes(stage) && ticketId) {
        // Enviar mensaje al API
        const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/messages/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ text: userText })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'No se pudo enviar el mensaje');
        }

        // Poll inmediato
        setTimeout(() => {
          fetch(`http://localhost:8000/api/tickets/${ticketId}/messages/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
            .then(r => r.json())
            .then(msgs => {
              const newMsgs = msgs.map(m => ({
                type: m.sender === 'user' ? 'user' : (m.sender === 'technician' ? 'technician' : 'bot'),
                content: m.text,
                timestamp: new Date(m.created_at),
                sender_display: m.sender_display
              }));
              setMessages(newMsgs);
            })
            .catch(console.error);
        }, 500);

        setIsLoading(false);
        return;
      }

      setIsLoading(false);
    } catch (err) {
      console.error('Error:', err);
      setError('No pudimos procesar tu solicitud. Intenta de nuevo.');
      const errMsg = {
        type: 'bot',
        content: '❌ Oops, algo no funcionó. Por favor intenta de nuevo.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errMsg]);
      setIsLoading(false);
    }
  };

  // Manejar selección de ubicación
  const handleLocationSelect = async (locationValue, locationLabel) => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      // Usuario selecciona → mostrar visual
      const userSelectionMsg = {
        type: 'user',
        content: `🏢 ${locationLabel}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userSelectionMsg]);

      // Mostrar cargando
      const loadingMsg = {
        type: 'bot',
        content: 'Registrando tu caso... ⏳',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, loadingMsg]);
      setStage('creating_ticket');

      setSelectedLocation(locationValue);
      setSelectedLocationName(locationLabel);

      // Crear ticket
      const ticketData = {
        title: userProblem.substring(0, 100),
        description: userProblem,
        location: locationValue,
        category: 'Otro',
        priority: 'medium'
      };

      const response = await fetch('http://localhost:8000/api/tickets/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(ticketData)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || errData.error || 'No se pudo crear el ticket');
      }

      const ticket = await response.json();
      setTicketId(ticket.id);
      setTicketStatus(ticket.status);

      // Confirmar
      const confirmMsg = {
        type: 'bot',
        content: `Listo, recibimos tu reporte desde ${locationLabel}. ✅\nTu caso quedó registrado como #${ticket.id}.\nSi necesitas agregar algo más, escríbelo aquí.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, confirmMsg]);
      setStage('waiting_technician');
      
      setIsLoading(false);
    } catch (err) {
      console.error('Error creando ticket:', err);
      setError(err.message || 'No pudimos crear el ticket. Intenta de nuevo.');
      const errMsg = {
        type: 'bot',
        content: err.message || '❌ Hubo un problema al crear el ticket. Intenta de nuevo por favor.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errMsg]);
      setStage('asking_location'); // Volver a pedir ubicación
      setIsLoading(false);
    }
  };

  // Manejar encuesta
  const handleSurveySubmit = async (stars, comment) => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await refreshAccessToken();
      if (!token) throw new Error('No token');

      // Enviar calificación al API
      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/rating/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          stars: stars,
          comment: comment || ""
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar la calificación');
      }

      setRating(stars);
      setSurveyComment(comment);

      // Gracias
      const thankMsg = {
        type: 'bot',
        content: '¡Gracias por tu calificación! ⭐\n\nTu opinión nos ayuda a mejorar.\nQue tengas un excelente día. 😊',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, thankMsg]);
      setStage('done');
      
      setIsLoading(false);
    } catch (err) {
      console.error('Error submitting survey:', err);
      setError(`No pudimos guardar tu calificación: ${err.message}`);
      setIsLoading(false);
    }
  };

  // Renderizado
  return (
    <div className="chat-portal">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-title">
          <span style={{ fontSize: '24px' }}>💬</span>
          <h1>TechDesk Support</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="chat-header-status">
            <span className="status-dot"></span>
            En línea
          </div>
          {onBackHome && (
            <button 
              onClick={onBackHome}
              style={{
                padding: '6px 12px',
                backgroundColor: '#f0f0f0',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              ← Atrás
            </button>
          )}
          <button 
            onClick={onLogout}
            style={{
              padding: '6px 12px',
              backgroundColor: '#f0f0f0',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            Salir
          </button>
        </div>
      </div>

      {/* Banner de ticket activo */}
      {ticketId && (
        <div style={{
          padding: '12px 16px',
          background: '#f0f7ff',
          borderBottom: '1px solid #cce5ff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ fontSize: '14px' }}>
            <strong>🎫 Ticket #{ticketId}</strong>
            <span style={{ marginLeft: '12px', color: '#666' }}>
              {stage === 'waiting_technician' && '🟡 Respuesta automática — un técnico se pondrá en contacto contigo'}
              {stage === 'in_chat' && '🔵 '}
              {ticketAssignee && <>{ticketAssignee} está atendiendo tu caso</>}
              {isSurveyPending && '🟠 Caso cerrado — pendiente de encuesta'}
              {isCaseFinalized && '🟢 Caso finalizado'}
            </span>
          </div>
        </div>
      )}

      {/* Mensajes */}
      <div className="chat-body">
        <div className="content-wrapper">
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <MessageBubble key={idx} message={msg} type={msg.type} />
            ))}

            {/* Selector de ubicación */}
            {stage === 'asking_location' && (
              <LocationButtons 
                onSelect={handleLocationSelect}
                isLoading={isLoading}
              />
            )}

            {/* Encuesta de calificación */}
            {showSurvey && (
              <SurveyCard 
                onSubmit={handleSurveySubmit}
                isLoading={isLoading}
              />
            )}

            {/* Error */}
            {error && (
              <div style={{
                backgroundColor: '#ffe6e6',
                borderLeft: '3px solid #FF3B30',
                borderRadius: '6px',
                padding: '12px',
                marginTop: '12px',
                color: '#d32f2f',
                fontSize: '13px'
              }}>
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input - Solo en ciertos stages y si el ticket NO está cerrado */}
      {(['greeting', 'asking_problem', 'waiting_technician', 'in_chat'].includes(stage) && 
        !['closed', 'resolved'].includes(ticketStatus)) && (
        <div className="chat-input-area">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            placeholder={
              stage === 'greeting' ? 'Cuéntame tu nombre...' :
              stage === 'asking_problem' ? 'Describe tu problema...' :
              'Escribe tu mensaje...'
            }
            disabled={isLoading}
            rows={1}
            style={{ opacity: isLoading ? 0.6 : 1 }}
          />
          <button 
            onClick={handleSendMessage}
            disabled={isLoading || !inputValue.trim()}
            className="send-btn"
          >
            {isLoading ? '⏳' : '📤'}
          </button>
        </div>
      )}

      {/* Mensaje cuando caso está cerrado */}
      {isCaseFinalized && (
        <div style={{
          padding: '16px',
          background: '#fef2f2',
          border: '2px solid #fca5a5',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#991b1b',
          fontSize: '14px',
          fontWeight: '600',
          margin: '12px'
        }}>
          🔒 Este caso ya fue calificado y quedó bloqueado.
        </div>
      )}
    </div>
  );
}
