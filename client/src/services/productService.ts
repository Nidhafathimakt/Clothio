import apiClient from '../api/apiClient';

export const productService = {
  getAll: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/products', { params });
    return res.data;
  },

  getById: async (id: string) => {
    const res = await apiClient.get(`/products/${id}`);
    return res.data.product;
  },

  create: async (data: FormData | Record<string, unknown>) => {
    const res = await apiClient.post('/products', data);
    return res.data.product;
  },

  update: async (id: string, data: FormData) => {
    const res = await apiClient.put(`/products/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.product;
  },

  delete: async (id: string) => {
    const res = await apiClient.delete(`/products/${id}`);
    return res.data;
  },
};
