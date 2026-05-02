import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000/api';

// Crear instancia de axios
const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepción para agregar token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepción para refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_BASE}/auth/refresh/`, {
          refresh: refreshToken,
        });

        localStorage.setItem('access_token', response.data.access);
        apiClient.defaults.headers.common.Authorization = `Bearer ${response.data.access}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// ============================================================================
// AUTH ENDPOINTS
// ============================================================================

export const authAPI = {
  login: (username, password) =>
    apiClient.post('/auth/login/', { username, password }),
  
  logout: (refreshToken) =>
    apiClient.post('/auth/logout/', { refresh: refreshToken }),
  
  refreshToken: (refreshToken) =>
    apiClient.post('/auth/refresh/', { refresh: refreshToken }),
  
  getProfile: () =>
    apiClient.get('/user/profile/'),
};

// ============================================================================
// TICKET ENDPOINTS
// ============================================================================

export const ticketAPI = {
  // GET /api/tickets/ - Lista todos mis tickets
  getTickets: (filters = {}) =>
    apiClient.get('/tickets/', { params: filters }),
  
  // GET /api/tickets/my_tickets/ - Solo mis tickets
  getMyTickets: () =>
    apiClient.get('/tickets/my_tickets/'),
  
  // GET /api/tickets/{id}/ - Ver detalles
  getTicket: (id) =>
    apiClient.get(`/tickets/${id}/`),
  
  // POST /api/tickets/ - Crear nuevo ticket
  createTicket: (data) =>
    apiClient.post('/tickets/', data),
  
  // PATCH /api/tickets/{id}/ - Actualizar (staff only)
  updateTicket: (id, data) =>
    apiClient.patch(`/tickets/${id}/`, data),
  
  // GET /api/tickets/unassigned/ - Sin asignar (staff)
  getUnassigned: () =>
    apiClient.get('/tickets/unassigned/'),
  
  // GET /api/tickets/my_workload/ - Mis asignados (staff)
  getMyWorkload: () =>
    apiClient.get('/tickets/my_workload/'),
};

// ============================================================================
// STATS ENDPOINTS
// ============================================================================

export const statsAPI = {
  getDashboard: () =>
    apiClient.get('/stats/dashboard/'),
};

export default apiClient;
