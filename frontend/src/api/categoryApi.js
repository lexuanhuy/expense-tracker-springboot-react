import axiosClient from './axiosClient';

export const categoryApi = {
  getAll: (type) =>
    axiosClient
      .get('/categories', { params: type ? { type } : {} })
      .then((r) => r.data),
  create: (payload) => axiosClient.post('/categories', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/categories/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/categories/${id}`).then((r) => r.data),
};