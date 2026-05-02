import React from 'react';

/**
 * ErrorBoundary.jsx
 * Componente para capturar errores no manejados en React
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    console.error('ErrorBoundary getDerivedStateFromError:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary componentDidCatch:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#f3f4f6',
          flexDirection: 'column',
          gap: '20px',
          padding: '20px',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          <div style={{
            background: 'white',
            padding: '40px',
            borderRadius: '8px',
            maxWidth: '600px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <h1 style={{ color: '#ef4444', marginTop: 0 }}>⚠️ Error en la Aplicación</h1>
            <p style={{ color: '#6b7280', marginBottom: '20px' }}>
              Algo salió mal. Por favor, intenta las siguientes opciones:
            </p>
            
            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <details style={{
                background: '#fef2f2',
                padding: '12px',
                borderRadius: '4px',
                border: '1px solid #fecaca',
                marginBottom: '20px',
                cursor: 'pointer'
              }}>
                <summary style={{ color: '#991b1b', fontWeight: 'bold', cursor: 'pointer' }}>
                  📋 Detalles del error (click para ver)
                </summary>
                <pre style={{
                  margin: '12px 0 0 0',
                  fontSize: '11px',
                  overflow: 'auto',
                  color: '#7c2d12',
                  maxHeight: '200px',
                  backgroundColor: '#fff7ed',
                  padding: '10px',
                  borderRadius: '3px'
                }}>
                  {this.state.error?.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: '10px 20px',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                🔄 Recargar página
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = '/';
                }}
                style={{
                  padding: '10px 20px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                🔐 Limpiar y login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
