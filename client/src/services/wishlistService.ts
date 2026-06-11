import apiClient from '../api/apiClient';

export const wishlistService = {
  getWishlist: async () => {
    const res = await apiClient.get('/wishlist');
    return res.data.wishlist;
  },

  addProduct: async (productId: string) => {
    const res = await apiClient.post('/wishlist', { productId });
    return res.data.wishlist;
  },

  removeProduct: async (productId: string) => {
    const res = await apiClient.delete(`/wishlist/${productId}`);
    return res.data.wishlist;
  },

  moveToCart: async (productId: string) => {
    const res = await apiClient.post(`/wishlist/${productId}/move-to-cart`);
    return res.data.wishlist;
  },
};
