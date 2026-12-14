import api from './api';

export const sessionService = {
  create: async (payload) => {
    const { data } = await api.post('/sessions', payload);
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/sessions', { params });
    return data;
  },
};
