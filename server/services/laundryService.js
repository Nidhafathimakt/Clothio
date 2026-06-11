const LaundryOrder = require('../models/LaundryOrder');
const Payment = require('../models/Payment');
const razorpayService = require('./razorpayService');
const AppError = require('../utils/AppError');

const PRICING = {
  dry_cleaning: 299,
  wash_fold: 99,
  specialty_care: 499,
};

const laundryService = {
  getPricing: () => PRICING,

  schedulePickup: async (userId, data) => {
    const { serviceType, pickupDate, pickupTime, itemCount, weight, specialInstructions, address } = data;

    let totalAmount = PRICING[serviceType] || 299;
    if (serviceType === 'wash_fold' && weight) {
      totalAmount = Math.max(PRICING.wash_fold, Math.round(weight * 49));
    } else if (itemCount > 1) {
      totalAmount = totalAmount * itemCount;
    }

    const order = await razorpayService.createOrder({
      amount: totalAmount,
      receipt: `laundry_${userId}_${Date.now()}`,
      notes: { type: 'laundry', serviceType },
    });

    const deliveryDate = new Date(pickupDate);
    deliveryDate.setDate(deliveryDate.getDate() + 3);

    const laundry = await LaundryOrder.create({
      user: userId,
      serviceType,
      pickupDate: new Date(pickupDate),
      pickupTime,
      deliveryDate,
      deliveryTime: '10:00 AM - 2:00 PM',
      itemCount: itemCount || 1,
      weight: weight || 0,
      specialInstructions,
      address,
      totalAmount,
      razorpayOrderId: order.id,
    });

    await Payment.create({
      user: userId,
      type: 'laundry',
      referenceId: laundry._id,
      amount: totalAmount,
      status: 'created',
      razorpayOrderId: order.id,
      description: `Laundry: ${serviceType}`,
    });

    return { laundry, order, keyId: razorpayService.getKeyId() };
  },

  confirmPayment: async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const valid = razorpayService.verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
    if (!valid) throw new AppError('Payment verification failed', 400);

    const laundry = await LaundryOrder.findOne({ user: userId, razorpayOrderId });
    if (!laundry) throw new AppError('Laundry order not found', 404);

    laundry.paymentStatus = 'paid';
    laundry.status = 'scheduled';
    laundry.razorpayPaymentId = razorpayPaymentId;
    await laundry.save();

    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      { status: 'paid', razorpayPaymentId, razorpaySignature }
    );

    return laundry;
  },

  getUserOrders: (userId) => LaundryOrder.find({ user: userId }).sort('-createdAt'),

  getAllOrders: () => LaundryOrder.find().populate('user', 'name email').sort('-createdAt'),

  updateStatus: async (id, status) => {
    const order = await LaundryOrder.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) throw new AppError('Order not found', 404);
    return order;
  },

  cancelOrder: async (id, userId, role) => {
    const order = await LaundryOrder.findById(id);
    if (!order) throw new AppError('Order not found', 404);
    if (role === 'user' && order.user.toString() !== userId.toString()) {
      throw new AppError('Not authorized', 403);
    }
    if (!['scheduled', 'picked_up'].includes(order.status)) {
      throw new AppError('Cannot cancel at this stage', 400);
    }
    order.status = 'cancelled';
    await order.save();
    return order;
  },
};

module.exports = laundryService;
