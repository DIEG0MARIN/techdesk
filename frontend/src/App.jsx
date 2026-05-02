import { useEffect, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import LoginForm from './components/LoginForm';
import Navigation from './components/Navigation';
import TicketList from './components/TicketList';
import TicketDetail from './components/TicketDetail';
import CreateTicket from './components/CreateTicket';
import TechnicianDashboard from './components/TechnicianDashboard';
import TechnicianTicketView from './components/TechnicianTicketView';
import ChatPortal from './pages/user/ChatPortal';
import UserHome from './pages/user/UserHome';
import * as api from './api/api';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [userTickets, setUserTickets] = useState([]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    // Si es técnico (is_staff), va al panel técnico
    // Si es usuario regular, va al dashboard
    setPage('home');
  };

  const handleLogout = () => {
    setUser(null);
    setUserTickets([]);
    setPage('login');
  };

  const handleSelectTicket = (ticketOrId) => {
    const ticketId = typeof ticketOrId === 'object' ? ticketOrId.id : ticketOrId;
    setSelectedTicketId(ticketId);
    setSelectedTicket(typeof ticketOrId === 'object' ? ticketOrId : null);
    setPage(user?.is_staff ? 'tech-ticket' : 'ticket-chat');
  };

  const handleBackToDashboard = () => {
    setSelectedTicketId(null);
    setSelectedTicket(null);
    setPage('dashboard');
  };

  const handleTicketCreated = () => {
    setPage(user?.is_staff ? 'tech-dashboard' : 'dashboard');
  };

  useEffect(() => {
    if (!user || user.is_staff) {
      setUserTickets([]);
      return;
    }

    const loadTickets = async () => {
      try {
        const data = await api.getMyTickets();
        setUserTickets(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error cargando tickets del usuario:', err);
        setUserTickets([]);
      }
    };

    loadTickets();
  }, [user, page]);

  // Determinar si el usuario es técnico
  const isTechnician = user?.is_staff === true;
  const pendingSurveyTickets = userTickets.filter(
    (ticket) => ['closed', 'resolved'].includes(ticket.status) && !ticket.has_rating
  );
  const pendingSurveyTicket = pendingSurveyTickets[0] || null;

  if (page === 'login') {
    return <LoginForm onSuccess={handleLoginSuccess} />;
  }

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', backgroundColor: isTechnician ? '#f3f4f6' : '#f9fafb' }}>
        {isTechnician && (
          <Navigation 
            user={user} 
            onLogout={handleLogout} 
            onCreateClick={() => !isTechnician && setPage('create')}
            onHomeClick={() => setPage('home')}
          />
        )}
        <main style={{ maxWidth: isTechnician ? '1400px' : '100%', margin: '0 auto', padding: isTechnician ? '20px' : '0' }}>
          {/* HOME PAGE - Usuarios: UserHome | Técnicos: TechnicianDashboard */}
          {page === 'home' && (
            isTechnician ? (
              <TechnicianDashboard 
                onSelectTicket={handleSelectTicket} 
                userName={user?.first_name}
                currentUser={user}
              />
            ) : (
              <UserHome
                userName={user?.first_name}
                pendingSurveyTicket={pendingSurveyTicket}
                onOpenPendingSurvey={() => {
                  setSelectedTicketId(pendingSurveyTicket.id);
                  setSelectedTicket(pendingSurveyTicket);
                  setPage('ticket-chat');
                }}
                onCreateNew={() => setPage('chat')}
                onViewTickets={() => setPage('dashboard')}
              />
            )
          )}

          {/* CHAT PORTAL - Crear nuevo con IA */}
          {!isTechnician && page === 'chat' && (
            <ChatPortal 
              userName={user?.first_name} 
              onLogout={handleLogout} 
              onBackHome={() => setPage('home')}
            />
          )}

          {/* USUARIO ROUTES */}
          {!isTechnician && page === 'dashboard' && (
            <TicketList
              onSelectTicket={handleSelectTicket}
              onBackHome={() => setPage('home')}
              onCreateNew={() => setPage('chat')}
            />
          )}
          
          {!isTechnician && page === 'ticket-detail' && (
            <TicketDetail ticketId={selectedTicketId} onBack={handleBackToDashboard} />
          )}

          {!isTechnician && page === 'ticket-chat' && (
            <ChatPortal 
              userName={user?.first_name} 
              onLogout={handleLogout} 
              onBackHome={() => setPage('dashboard')}
              existingTicket={selectedTicket}
            />
          )}

          {!isTechnician && page === 'create' && (
            <CreateTicket 
              onSuccess={handleTicketCreated}
              onCancel={() => setPage('home')}
            />
          )}

          {/* TÉCNICO ROUTES */}
          {isTechnician && page === 'tech-dashboard' && (
            <TechnicianDashboard 
              onSelectTicket={handleSelectTicket} 
              userName={user?.first_name}
              currentUser={user}
            />
          )}

          {isTechnician && page === 'tech-ticket' && (
            <TechnicianTicketView ticketId={selectedTicketId} onBack={handleBackToDashboard} />
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
}
