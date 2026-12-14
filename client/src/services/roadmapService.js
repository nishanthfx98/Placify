import api from './api';

export const roadmapService = {
  generate: async (payload) => {
    const { data } = await api.post('/roadmaps/generate', payload);
    return data;
  },
  getAll: async () => {
    const { data } = await api.get('/roadmaps');
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/roadmaps/${id}`);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/roadmaps/${id}`, payload);
    return data;
  },
};
