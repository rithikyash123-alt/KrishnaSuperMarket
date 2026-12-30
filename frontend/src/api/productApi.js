// src/api/productApi.js
// Product API requests to the backend

import api from './client';

export const productApi = {
  /**
   * Fetch all products with optional filters
   * @param {Object} params - { categoryId, search }
   */
  getAll: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.categoryId) query.append('categoryId', params.categoryId);
    if (params.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = queryString ? `/products?${queryString}` : '/products';
    return await api.get(endpoint);
  },

  /**
   * Fetch a single product by ID
   */
  getById: async (id) => {
    return await api.get(`/products/${id}`);
  },

  /**
   * Create a new product (Admin)
   */
  create: async (productData) => {
    return await api.post('/products', productData);
  },

  /**
   * Update an existing product (Admin)
   */
  update: async (id, productData) => {
    return await api.put(`/products/${id}`, productData);
  },

  /**
   * Delete a product (Admin)
   */
  delete: async (id) => {
    return await api.delete(`/products/${id}`);
  },
};

export default productApi;

