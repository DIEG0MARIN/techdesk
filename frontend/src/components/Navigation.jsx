export default function Navigation({ user, onLogout, onCreateClick, onHomeClick }) {
  return (
    <nav style={{
      background: 'white',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderBottom: '1px solid #e5e7eb',
      padding: '20px 0'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <button
          onClick={onHomeClick}
          style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#1f2937',
            margin: 0,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          🎫 TechDesk
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button
            onClick={onCreateClick}
            style={{
              padding: '8px 16px',
              fontWeight: 'bold',
              color: '#374151',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            ➕ Crear Ticket
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            borderLeft: '1px solid #d1d5db',
            paddingLeft: '20px'
          }}>
            <div>
              <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#1f2937', margin: '0' }}>
                {user?.firstName || user?.username || 'Admin'}
              </p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0' }}>👨‍💼 Técnico</p>
            </div>

            <button
              onClick={onLogout}
              style={{
                padding: '6px 12px',
                background: '#ef4444',
                color: 'white',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Salir
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
