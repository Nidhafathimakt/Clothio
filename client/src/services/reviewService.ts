import apiClient from '../api/apiClient';

export const reviewService = {
  getByProduct: async (productId: string) => {
    const res = await apiClient.get(`/reviews/product/${productId}`);
    return res.data.reviews;
  },

  create: async (data: { productId: string; rating: number; comment?: string }) => {
    const res = await apiClient.post('/reviews', data);
    return res.data.review;
  },

  delete: async (id: string) => {
    const res = await apiClient.delete(`/reviews/${id}`);
    return res.data;
  },
};
