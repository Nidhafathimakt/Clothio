const subscriptionService = require('../services/subscriptionService');
const catchAsync = require('../utils/catchAsync');

module.exports = {
  getPlans: catchAsync(async (req, res) => {
    const plans = await subscriptionService.getPlans();
    res.json({ success: true, plans });
  }),

  getMySubscription: catchAsync(async (req, res) => {
    const subscription = await subscriptionService.getUserSubscription(req.user._id);
    res.json({ success: true, subscription });
  }),

  subscribe: catchAsync(async (req, res) => {
    const result = await subscriptionService.subscribe(req.user._id, req.body.planId);
    res.status(201).json({ success: true, ...result });
  }),

  confirmPayment: catchAsync(async (req, res) => {
    const subscription = await subscriptionService.confirmPayment(req.user._id, req.body);
    res.json({ success: true, subscription });
  }),

  cancel: catchAsync(async (req, res) => {
    const subscription = await subscriptionService.cancel(req.user._id);
    res.json({ success: true, subscription });
  }),

  renew: catchAsync(async (req, res) => {
    const result = await subscriptionService.renew(req.user._id);
    res.json({ success: true, ...result });
  }),

  getHistory: catchAsync(async (req, res) => {
    const history = await subscriptionService.getHistory(req.user._id);
    res.json({ success: true, history });
  }),
};
