import api from './api';

export const progressService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/progress', { params });
    return data;
  },
  upsert: async (payload) => {
    const { data } = await api.post('/progress', payload);
    return data;
  },
  updateById: async (id, payload) => {
    const { data } = await api.put(`/progress/${id}`, payload);
    return data;
  },
};
