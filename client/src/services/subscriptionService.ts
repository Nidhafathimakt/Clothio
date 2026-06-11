import apiClient from '../api/apiClient';

export const subscriptionService = {
  getPlans: async () => {
    const res = await apiClient.get('/subscriptions/plans');
    return res.data.plans;
  },
  getMySubscription: async () => {
    const res = await apiClient.get('/subscriptions/my');
    return res.data.subscription;
  },
  subscribe: async (planId: string) => {
    const res = await apiClient.post('/subscriptions/subscribe', { planId });
    return res.data;
  },
  confirmPayment: async (data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => {
    const res = await apiClient.post('/subscriptions/confirm-payment', data);
    return res.data.subscription;
  },
  cancel: async () => {
    const res = await apiClient.post('/subscriptions/cancel');
    return res.data.subscription;
  },
  renew: async () => {
    const res = await apiClient.post('/subscriptions/renew');
    return res.data;
  },
  getHistory: async () => {
    const res = await apiClient.get('/subscriptions/history');
    return res.data.history;
  },
};
