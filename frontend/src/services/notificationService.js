import api from './api';

export const notificationService = {
  async getAll(limit = 25) {
    const { data } = await api.get('/notifications', { params: { limit } });
    return data;
  },
  async markRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  async markAllRead() {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
};
