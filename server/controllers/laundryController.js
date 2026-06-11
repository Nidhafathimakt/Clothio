const laundryService = require('../services/laundryService');
const catchAsync = require('../utils/catchAsync');

module.exports = {
  getPricing: catchAsync(async (req, res) => {
    res.json({ success: true, pricing: laundryService.getPricing() });
  }),

  schedulePickup: catchAsync(async (req, res) => {
    const result = await laundryService.schedulePickup(req.user._id, req.body);
    res.status(201).json({ success: true, ...result });
  }),

  confirmPayment: catchAsync(async (req, res) => {
    const laundry = await laundryService.confirmPayment(req.user._id, req.body);
    res.json({ success: true, laundry });
  }),

  getMyOrders: catchAsync(async (req, res) => {
    const orders = await laundryService.getUserOrders(req.user._id);
    res.json({ success: true, orders });
  }),

  getAllOrders: catchAsync(async (req, res) => {
    const orders = await laundryService.getAllOrders();
    res.json({ success: true, orders });
  }),

  updateStatus: catchAsync(async (req, res) => {
    const order = await laundryService.updateStatus(req.params.id, req.body.status);
    res.json({ success: true, order });
  }),

  cancelOrder: catchAsync(async (req, res) => {
    const order = await laundryService.cancelOrder(req.params.id, req.user._id, req.user.role);
    res.json({ success: true, order });
  }),
};
