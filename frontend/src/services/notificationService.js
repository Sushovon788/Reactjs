import api from './api';

const notificationService = {
  getNotifications: async (params = {}) => {
    const res = await api.get('/notifications', { params });
    return res.data;
  },

  markAsRead: async (id) => {
    await api.patch(`/notifications/${encodeURIComponent(id)}/read`);
  },

  markAllAsRead: async () => {
    await api.patch('/notifications/read-all');
  },

  deleteNotification: async (id) => {
    await api.delete(`/notifications/${encodeURIComponent(id)}`);
  },

  getNotificationSettings: async () => {
    const res = await api.get('/notifications/settings');
    return res.data;
  },

  updateNotificationSettings: async (settings) => {
    await api.put('/notifications/settings', settings);
  },
};

export default notificationService;