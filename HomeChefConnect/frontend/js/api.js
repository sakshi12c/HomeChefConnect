// API Helper Functions
// Contains all API calls to the backend

const API_BASE_URL = 'http://localhost:5000/api';

// Get Authorization Header
function getAuthHeader() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

// API Call Helper
async function apiCall(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: getAuthHeader(),
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    return response;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth API Calls
const authAPI = {
  login: (email, password) =>
    fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  register: (userData) =>
    fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    }),

  getCurrentUser: () => apiCall('/auth/me'),
};

// Chef API Calls
const chefAPI = {
  register: (chefData) =>
    fetch(`${API_BASE_URL}/chef/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chefData),
    }),

  getProfile: () => apiCall('/chef/profile'),

  updateProfile: (profileData) => apiCall('/chef/profile', 'PUT', profileData),

  getAllChefs: () => fetch(`${API_BASE_URL}/chef/all`),
};

// Food Items API Calls
const foodAPI = {
  createFoodItem: (foodData) => apiCall('/foods/create', 'POST', foodData),

  getAllFoodItems: () => fetch(`${API_BASE_URL}/foods/all`),

  getFoodItem: (id) => fetch(`${API_BASE_URL}/foods/${id}`),

  getFoodItemsByChef: (chefId) => fetch(`${API_BASE_URL}/foods/chef/${chefId}`),

  updateFoodItem: (id, foodData) => apiCall(`/foods/${id}`, 'PUT', foodData),

  deleteFoodItem: (id) => apiCall(`/foods/${id}`, 'DELETE'),
};

// Orders API Calls
const ordersAPI = {
  createOrder: (orderData) => apiCall('/orders/create', 'POST', orderData),

  getUserOrders: () => apiCall('/orders/user'),

  getChefOrders: () => apiCall('/orders/chef'),

  getOrder: (id) => apiCall(`/orders/${id}`),

  updateOrderStatus: (id, statusData) => apiCall(`/orders/${id}/status`, 'PUT', statusData),

  cancelOrder: (id) => apiCall(`/orders/${id}/cancel`, 'PUT'),
};

// Admin API Calls
const adminAPI = {
  getDashboardStats: () => apiCall('/admin/stats'),

  getAllUsers: () => apiCall('/admin/users'),

  getAllChefs: () => apiCall('/admin/chefs'),

  getAllOrders: () => apiCall('/admin/orders'),

  deleteUser: (userId) => apiCall(`/admin/user/${userId}`, 'DELETE'),

  verifyChef: (chefId) => apiCall(`/admin/chef/${chefId}/verify`, 'PUT'),

  updateOrderStatus: (orderId, statusData) => apiCall(`/admin/order/${orderId}/status`, 'PUT', statusData),
};