const crypto = require('crypto');
const AppError = require('../utils/AppError');

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;
const isConfigured = !!(keyId && keySecret);

let razorpayInstance = null;
if (isConfigured) {
  const Razorpay = require('razorpay');
  razorpayInstance = new Razorpay({ key_id: keyId, key_secret: keySecret });
}

const razorpayService = {
  isConfigured: () => isConfigured,

  getKeyId: () => keyId || 'rzp_test_demo',

  createOrder: async ({ amount, receipt, notes = {} }) => {
    if (!isConfigured) {
      const demoOrderId = `order_demo_${Date.now()}`;
      return {
        id: demoOrderId,
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt,
        demo: true,
      };
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt,
      notes,
    });
    return order;
  },

  verifyPayment: ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    if (!isConfigured) {
      return razorpayPaymentId?.startsWith('pay_demo_') || razorpayPaymentId?.startsWith('demo_');
    }

    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto.createHmac('sha256', keySecret).update(body).digest('hex');
    return expected === razorpaySignature;
  },

  refund: async (paymentId, amount) => {
    if (!isConfigured) return { id: `rfnd_demo_${Date.now()}`, status: 'processed' };
    return razorpayInstance.payments.refund(paymentId, { amount: Math.round(amount * 100) });
  },
};

module.exports = razorpayService;
