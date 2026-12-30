// src/api/notificationApi.js
// Client API for fetching user notifications

import { api } from './client';

export const notificationApi = {
  getMyNotifications: () => api.get('/notifications/my-notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

export default notificationApi;
