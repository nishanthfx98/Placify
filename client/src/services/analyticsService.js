import api from './api';

export const analyticsService = {
  getDashboard: async () => {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },
  getPerformance: async () => {
    const { data } = await api.get('/analytics/performance');
    return data;
  },
  getAnalyticsReadiness: async () => {
    const { data } = await api.get('/analytics/readiness');
    return data;
  },
  getReadiness: async () => {
    const { data } = await api.get('/readiness');
    return data;
  },
  getReadinessHistory: async () => {
    const { data } = await api.get('/readiness/history');
    return data;
  },
};
