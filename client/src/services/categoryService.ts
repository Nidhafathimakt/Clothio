import apiClient from '../api/apiClient';

export const categoryService = {
  getAll: async () => {
    const res = await apiClient.get('/categories');
    return res.data.categories;
  },

  getBySlug: async (slug: string) => {
    const res = await apiClient.get(`/categories/slug/${slug}`);
    return res.data.category;
  },

  create: async (data: FormData) => {
    const res = await apiClient.post('/categories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.category;
  },

  update: async (id: string, data: FormData) => {
    const res = await apiClient.put(`/categories/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.category;
  },

  delete: async (id: string) => {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data;
  },
};
