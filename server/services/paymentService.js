const Payment = require('../models/Payment');
const Order = require('../models/Order');
const razorpayService = require('./razorpayService');
const AppError = require('../utils/AppError');

const paymentService = {
  getUserPayments: (userId) => Payment.find({ user: userId }).sort('-createdAt'),

  getAllPayments: () => Payment.find().populate('user', 'name email').sort('-createdAt'),

  createProductPayment: async (userId, { amount, orderId, description }) => {
    const order = await razorpayService.createOrder({
      amount,
      receipt: `product_${userId}_${Date.now()}`,
      notes: { type: 'product', orderId },
    });

    const payment = await Payment.create({
      user: userId,
      type: 'product',
      referenceId: orderId,
      amount,
      status: 'created',
      razorpayOrderId: order.id,
      description,
    });

    return { payment, order, keyId: razorpayService.getKeyId() };
  },

  verifyPayment: async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const valid = razorpayService.verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
    if (!valid) throw new AppError('Payment verification failed', 400);

    const payment = await Payment.findOneAndUpdate(
      { user: userId, razorpayOrderId },
      { status: 'paid', razorpayPaymentId, razorpaySignature },
      { new: true }
    );
    if (!payment) throw new AppError('Payment not found', 404);

    if (payment.type === 'product' && payment.referenceId) {
      await Order.findByIdAndUpdate(payment.referenceId, { paymentStatus: 'paid' });
    }

    return payment;
  },

  refundPayment: async (paymentId) => {
    const payment = await Payment.findById(paymentId);
    if (!payment || payment.status !== 'paid') throw new AppError('Cannot refund', 400);
    if (payment.razorpayPaymentId) {
      await razorpayService.refund(payment.razorpayPaymentId, payment.amount);
    }
    payment.status = 'refunded';
    await payment.save();
    return payment;
  },
};

module.exports = paymentService;
