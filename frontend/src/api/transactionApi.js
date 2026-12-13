import axiosClient from './axiosClient';

export const transactionApi = {
  getByMonth: ({ year, month, type }) =>
    axiosClient
      .get('/transactions', { params: { year, month, ...(type ? { type } : {}) } })
      .then((r) => r.data),
  getSummary: ({ year, month }) =>
    axiosClient.get('/transactions/summary', { params: { year, month } }).then((r) => r.data),
  create: (payload) => axiosClient.post('/transactions', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/transactions/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/transactions/${id}`).then((r) => r.data),
};