import apiClient from '../api/apiClient';

export const laundryService = {
  getPricing: async () => {
    const res = await apiClient.get('/laundry/pricing');
    return res.data.pricing;
  },
  schedulePickup: async (data: {
    serviceType: string;
    pickupDate: string;
    pickupTime: string;
    itemCount?: number;
    weight?: number;
    specialInstructions?: string;
    address: Record<string, string>;
  }) => {
    const res = await apiClient.post('/laundry/schedule', data);
    return res.data;
  },
  confirmPayment: async (data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => {
    const res = await apiClient.post('/laundry/confirm-payment', data);
    return res.data.laundry;
  },
  getMyOrders: async () => {
    const res = await apiClient.get('/laundry/my');
    return res.data.orders;
  },
  getAllOrders: async () => {
    const res = await apiClient.get('/laundry/all');
    return res.data.orders;
  },
  updateStatus: async (id: string, status: string) => {
    const res = await apiClient.put(`/laundry/${id}/status`, { status });
    return res.data.order;
  },
  cancelOrder: async (id: string) => {
    const res = await apiClient.put(`/laundry/${id}/cancel`);
    return res.data.order;
  },
};
