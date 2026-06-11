import apiClient from '../api/apiClient';

export const rentalService = {
  getProducts: async () => {
    const res = await apiClient.get('/rentals/products');
    return res.data.products;
  },
  getProductById: async (id: string) => {
    const res = await apiClient.get(`/rentals/products/${id}`);
    return res.data.product;
  },
  bookRental: async (data: {
    productId: string;
    startDate: string;
    durationDays: number;
    size?: string;
    color?: string;
    shippingAddress: Record<string, string>;
  }) => {
    const res = await apiClient.post('/rentals/book', data);
    return res.data;
  },
  confirmPayment: async (data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => {
    const res = await apiClient.post('/rentals/confirm-payment', data);
    return res.data.rental;
  },
  getMyRentals: async () => {
    const res = await apiClient.get('/rentals/my');
    return res.data.rentals;
  },
  getAllRentals: async () => {
    const res = await apiClient.get('/rentals/all');
    return res.data.rentals;
  },
  updateStatus: async (id: string, status: string) => {
    const res = await apiClient.put(`/rentals/${id}/status`, { status });
    return res.data.rental;
  },
  cancelRental: async (id: string) => {
    const res = await apiClient.put(`/rentals/${id}/cancel`);
    return res.data.rental;
  },
  createProduct: async (data: Record<string, unknown>) => {
    const res = await apiClient.post('/rentals/products', data);
    return res.data.product;
  },
  updateProduct: async (id: string, data: Record<string, unknown>) => {
    const res = await apiClient.put(`/rentals/products/${id}`, data);
    return res.data.product;
  },
  deleteProduct: async (id: string) => {
    const res = await apiClient.delete(`/rentals/products/${id}`);
    return res.data;
  },
};
