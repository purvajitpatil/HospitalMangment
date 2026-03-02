import axios from 'axios';

const API_URL = '/api/auth';

const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        username: email,
        password: password
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  },

  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/register`, userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  },

  getCurrentUser: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Decode token to get user info (simplified)
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      
      return {
        email: tokenPayload.sub,
        role: tokenPayload.role || 'PATIENT'
      };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
};

export default authService;