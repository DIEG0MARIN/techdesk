const API_BASE = 'http://127.0.0.1:8000/api';

// Helper para guardar tokens
const saveTokens = (access, refresh) => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
};

// Helper para obtener headers con token
const getHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

// Login
export const login = async (username, password) => {
  const response = await fetch(`${API_BASE}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Error al iniciar sesión');
  }

  const data = await response.json();
  saveTokens(data.access, data.refresh);
  return data;
};

// Logout
export const logout = async () => {
  try {
    await fetch(`${API_BASE}/auth/logout/`, {
      method: 'POST',
      headers: getHeaders()
    });
  } catch (err) {
    console.error('Error en logout:', err);
  } finally {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }
};

// Get Profile
export const getProfile = async () => {
  const response = await fetch(`${API_BASE}/user/profile/`, {
    headers: getHeaders()
  });

  if (!response.ok) {
    throw new Error('Error al obtener perfil');
  }

  return response.json();
};

// Get My Tickets
export const getMyTickets = async () => {
  const response = await fetch(`${API_BASE}/tickets/my_tickets/`, {
    headers: getHeaders()
  });

  if (!response.ok) {
    throw new Error('Error al obtener tickets');
  }

  return response.json();
};

// Get Ticket Detail
export const getTicketDetail = async (id) => {
  const response = await fetch(`${API_BASE}/tickets/${id}/`, {
    headers: getHeaders()
  });

  if (!response.ok) {
    throw new Error('Error al obtener ticket');
  }

  return response.json();
};

// Create Ticket
export const createTicket = async (data) => {
  const response = await fetch(`${API_BASE}/tickets/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Error al crear ticket');
  }

  return response.json();
};

// Update Ticket
export const updateTicket = async (id, data) => {
  const response = await fetch(`${API_BASE}/tickets/${id}/`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error('Error al actualizar ticket');
  }

  return response.json();
};

// Get Dashboard Stats
export const getDashboardStats = async () => {
  const response = await fetch(`${API_BASE}/stats/dashboard/`, {
    headers: getHeaders()
  });

  if (!response.ok) {
    throw new Error('Error al obtener estadísticas');
  }

  return response.json();
};
