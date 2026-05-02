import { useState } from 'react';
import * as api from '../api/api';

export default function LoginForm({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Usuario y contraseña requeridos');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.login(username, password);
      if (onSuccess) {
        onSuccess({
          id: response.user.id,
          username: response.user.username,
          first_name: response.user.first_name || response.user.username,
          last_name: response.user.last_name || '',
          email: response.user.email,
          is_staff: response.user.is_staff
        });
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #3b82f6, #1e40af)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '10px',
        boxShadow: '0 20px 25px rgba(0,0,0,0.1)',
        padding: '30px',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', textAlign: 'center', marginBottom: '10px' }}>
          🎫 TechDesk
        </h1>
        <p style={{ color: '#4b5563', textAlign: 'center', marginBottom: '30px' }}>Sistema de Soporte TI</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px' }}>
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box',
                opacity: isLoading ? 0.6 : 1
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#374151', fontWeight: 'bold', marginBottom: '8px' }}>
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123456"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box',
                opacity: isLoading ? 0.6 : 1
              }}
            />
          </div>

          {error && (
            <div style={{
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              color: '#991b1b',
              padding: '12px',
              borderRadius: '6px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              background: isLoading ? '#9ca3af' : '#3b82f6',
              color: 'white',
              padding: '12px',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '6px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '14px'
            }}
          >
            {isLoading ? '⏳ Conectando...' : '✓ Iniciar Sesión'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '12px', marginTop: '20px' }}>
          Prueba: admin / 123456
        </p>
      </div>
    </div>
  );
}
