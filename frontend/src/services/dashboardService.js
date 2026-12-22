import api from './api';

export const dashboardService = {
  async getPublicStats() {
    const { data } = await api.get('/public/stats');
    return data;
  },
  async getCitizenDashboard() {
    const { data } = await api.get('/dashboard/citizen');
    return data;
  },
  async getAdminDashboard() {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },
  async getActivityLogs(limit = 50) {
    const { data } = await api.get('/dashboard/admin/activity', { params: { limit } });
    return data;
  },
};
