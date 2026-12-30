// src/api/categoryApi.js
// Category API requests to the backend

import api from './client';

export const categoryApi = {
  /**
   * Fetch all categories from the supermarket database
   */
  getAll: async () => {
    return await api.get('/categories');
  },

  /**
   * Fetch single category by ID with its products
   */
  getById: async (id) => {
    return await api.get(`/categories/${id}`);
  },
};

export default categoryApi;
