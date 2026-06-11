import apiClient from '../api/apiClient';

export const cartService = {
  getCart: async () => {
    const res = await apiClient.get('/cart');
    return res.data.cart;
  },

  addItem: async (data: { productId: string; quantity?: number; size?: string; color?: string }) => {
    const res = await apiClient.post('/cart/items', data);
    return res.data.cart;
  },

  updateItem: async (itemId: string, quantity: number) => {
    const res = await apiClient.put(`/cart/items/${itemId}`, { quantity });
    return res.data.cart;
  },

  removeItem: async (itemId: string) => {
    const res = await apiClient.delete(`/cart/items/${itemId}`);
    return res.data.cart;
  },

  clearCart: async () => {
    const res = await apiClient.delete('/cart');
    return res.data.cart;
  },
};
