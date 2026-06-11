import apiClient from '../api/apiClient';

export const orderService = {
  placeOrder: async (data: {
    shippingAddress: Record<string, string>;
    paymentMethod?: string;
  }) => {
    const res = await apiClient.post('/orders', data);
    return res.data.order;
  },

  getMyOrders: async () => {
    const res = await apiClient.get('/orders/my');
    return res.data.orders;
  },

  getOrderById: async (id: string) => {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data.order;
  },

  cancelOrder: async (id: string) => {
    const res = await apiClient.put(`/orders/${id}/cancel`);
    return res.data.order;
  },

  getAllOrders: async () => {
    const res = await apiClient.get('/orders/all');
    return res.data.orders;
  },

  updateStatus: async (id: string, data: { orderStatus?: string; paymentStatus?: string; trackingNumber?: string }) => {
    const res = await apiClient.put(`/orders/${id}/status`, data);
    return res.data.order;
  },
};
