const SubscriptionPlan = require('../models/SubscriptionPlan');
const UserSubscription = require('../models/UserSubscription');
const Payment = require('../models/Payment');
const razorpayService = require('./razorpayService');
const AppError = require('../utils/AppError');

const subscriptionService = {
  getPlans: () => SubscriptionPlan.find({ isActive: true }).sort('price'),

  getUserSubscription: async (userId) => {
    const sub = await UserSubscription.findOne({ user: userId, status: 'active' })
      .populate('plan')
      .sort('-createdAt');
    if (sub && sub.endDate && new Date() > sub.endDate) {
      sub.status = 'expired';
      await sub.save();
      return null;
    }
    return sub;
  },

  isPremiumUser: async (userId) => {
    const sub = await subscriptionService.getUserSubscription(userId);
    return !!sub;
  },

  subscribe: async (userId, planId) => {
    const plan = await SubscriptionPlan.findById(planId);
    if (!plan || !plan.isActive) throw new AppError('Plan not found', 404);

    const existing = await UserSubscription.findOne({ user: userId, status: 'active' });
    if (existing) throw new AppError('You already have an active subscription', 400);

    const order = await razorpayService.createOrder({
      amount: plan.price,
      receipt: `sub_${userId}_${Date.now()}`,
      notes: { type: 'subscription', planId: plan._id.toString(), userId: userId.toString() },
    });

    const subscription = await UserSubscription.create({
      user: userId,
      plan: planId,
      status: 'pending',
      amount: plan.price,
      razorpayOrderId: order.id,
    });

    await Payment.create({
      user: userId,
      type: 'subscription',
      referenceId: subscription._id,
      amount: plan.price,
      status: 'created',
      razorpayOrderId: order.id,
      description: `${plan.name} subscription`,
    });

    return { subscription, order, keyId: razorpayService.getKeyId() };
  },

  confirmPayment: async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const valid = razorpayService.verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
    if (!valid) throw new AppError('Payment verification failed', 400);

    const subscription = await UserSubscription.findOne({ user: userId, razorpayOrderId });
    if (!subscription) throw new AppError('Subscription not found', 404);

    const plan = await SubscriptionPlan.findById(subscription.plan);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + (plan?.durationDays || 30));

    subscription.status = 'active';
    subscription.startDate = startDate;
    subscription.endDate = endDate;
    subscription.razorpayPaymentId = razorpayPaymentId;
    await subscription.save();

    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      { status: 'paid', razorpayPaymentId, razorpaySignature }
    );

    return subscription.populate('plan');
  },

  cancel: async (userId) => {
    const sub = await UserSubscription.findOne({ user: userId, status: 'active' });
    if (!sub) throw new AppError('No active subscription', 404);
    sub.status = 'cancelled';
    sub.autoRenew = false;
    await sub.save();
    return sub;
  },

  renew: async (userId) => {
    const old = await UserSubscription.findOne({ user: userId }).sort('-createdAt').populate('plan');
    if (!old) throw new AppError('No subscription to renew', 404);
    return subscriptionService.subscribe(userId, old.plan._id);
  },

  getHistory: (userId) =>
    UserSubscription.find({ user: userId }).populate('plan').sort('-createdAt'),
};

module.exports = subscriptionService;
