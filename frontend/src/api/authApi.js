// src/api/authApi.js
// Authentication API requests to the backend

import api from './client';

export const authApi = {
  /**
   * Register a new customer
   * @param {Object} userData - { name, email, password }
   */
  register: async (userData) => {
    return await api.post('/users/register', userData);
  },

  /**
   * Log in user
   * @param {Object} credentials - { email, password }
   */
  login: async (credentials) => {
    return await api.post('/users/login', credentials);
  },

  /**
   * Fetch current user profile using JWT token
   */
  getProfile: async () => {
    return await api.get('/users/profile');
  },
};

export default authApi;
