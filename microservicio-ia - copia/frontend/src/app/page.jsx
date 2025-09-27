'use client';

import { useState, useRef, useEffect } from 'react';
import './page.module.css';

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const messagesEndRef = useRef(null);

  // Auto-scroll al último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ↓↓↓ FUNCIÓN QUE SE CONECTA CON TU BACKEND ↓↓↓
  const askAgent = async (question) => {
    try {
      const response = await fetch('http://localhost:4000/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          question, 
          sessionId 
        }),
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Error desconocido');
      }

      return data.answer;
    } catch (error) {
      console.error('Error:', error);
      return 'Lo siento, hubo un error al procesar tu pregunta. Por favor, intenta nuevamente.';
    }
  };
  // ↑↑↑ FIN DE LA FUNCIÓN ↑↑↑

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      text: input,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // ↓↓↓ AQUÍ USAMOS LA FUNCIÓN askAgent ↓↓↓
      const answer = await askAgent(input);
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        text: answer,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: 'Error al conectar con el servicio. Intenta nuevamente.',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <h1 className="title">Agente IA - Asistente Virtual</h1>
        <p className="subtitle">Pregunta cualquier cosa sobre nuestra empresa</p>
      </header>

      {/* Chat Container */}
      <div className="chat-container">
        {/* Messages Area */}
        <div className="messages-area">
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🤖</div>
              <p>¡Hola! Soy tu asistente virtual. ¿En qué puedo ayudarte?</p>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message-wrapper ${message.isUser ? 'user-wrapper' : 'bot-wrapper'}`}
                >
                  <div
                    className={`message ${message.isUser ? 'user-message' : 'bot-message'}`}
                  >
                    <p className="message-text">{message.text}</p>
                    <span className="message-time">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="message-wrapper bot-wrapper">
                  <div className="message bot-message">
                    <div className="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="input-area">
          <form onSubmit={handleSubmit} className="input-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              className="input-field"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="send-button"
            >
              {loading ? '...' : 'Enviar'}
            </button>
          </form>
        </div>
      </div>

      {/* Appointment Section */}
      <div className="appointment-section">
        <h2 className="appointment-title">¿Necesitas una cita?</h2>
        <button className="appointment-button">
          Agendar Cita
        </button>
      </div>
    </div>
  );
}