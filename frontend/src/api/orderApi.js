// src/api/orderApi.js
// Client API for placing, tracking, and managing store pickup orders

import { api } from './client';

export const orderApi = {
  // Place a new order with payment method & items
  createOrder: (orderData) => api.post('/orders', orderData),

  // Customer: fetch my orders history & pickup passes
  getMyOrders: () => api.get('/orders/my-orders'),

  // Customer or Admin: get order details by ID
  getOrderById: (id) => api.get(`/orders/${id}`),

  // Admin: get all supermarket orders with optional status or search query
  getAllOrders: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    const queryString = query.toString();
    return api.get(`/orders${queryString ? `?${queryString}` : ''}`);
  },

  // Admin: update order status (e.g. READY_FOR_PICKUP)
  updateOrderStatus: (id, status, token = '') =>
    api.put(`/orders/${id}/status`, { status, token }),

  // Admin: verify pickup token/coupon from customer and mark Delivered
  verifyPickupAndDeliver: (id, token) =>
    api.post(`/orders/${id}/verify-pickup`, { token }),
};

export default orderApi;
