import api from './api';

export const complaintService = {
  async create(formData) {
    const { data } = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getMy(params = {}) {
    const { data } = await api.get('/complaints/my', { params });
    return data;
  },
  async getAll(params = {}) {
    const { data } = await api.get('/complaints', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/complaints/${id}`);
    return data;
  },
  async update(id, formData) {
    const { data } = await api.put(`/complaints/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/complaints/${id}`);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/status`, payload);
    return data;
  },
  async assign(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/assign`, payload);
    return data;
  },
};
