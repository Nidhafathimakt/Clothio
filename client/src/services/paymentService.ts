import apiClient from '../api/apiClient';

export const paymentService = {
  getMyPayments: async () => {
    const res = await apiClient.get('/payments/my');
    return res.data.payments;
  },
  createPayment: async (data: { amount: number; orderId: string; description?: string }) => {
    const res = await apiClient.post('/payments/create', data);
    return res.data;
  },
  verifyPayment: async (data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => {
    const res = await apiClient.post('/payments/verify', data);
    return res.data.payment;
  },
  getAllPayments: async () => {
    const res = await apiClient.get('/payments/all');
    return res.data.payments;
  },
  refundPayment: async (id: string) => {
    const res = await apiClient.post(`/payments/${id}/refund`);
    return res.data.payment;
  },
};
