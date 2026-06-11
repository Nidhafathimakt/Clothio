const orderService = require('../services/orderService');
const catchAsync = require('../utils/catchAsync');

const orderController = {
  placeOrder: catchAsync(async (req, res) => {
    const order = await orderService.placeOrder(req.user._id, req.body);
    res.status(201).json({ success: true, order });
  }),

  getMyOrders: catchAsync(async (req, res) => {
    const orders = await orderService.getUserOrders(req.user._id, req.query);
    res.json({ success: true, orders });
  }),

  getOrderById: catchAsync(async (req, res) => {
    const order = await orderService.getOrderById(req.params.id, req.user._id, req.user.role);
    res.json({ success: true, order });
  }),

  cancelOrder: catchAsync(async (req, res) => {
    const order = await orderService.cancelOrder(req.params.id, req.user._id, req.user.role);
    res.json({ success: true, order });
  }),

  getAllOrders: catchAsync(async (req, res) => {
    const orders = await orderService.getAllOrders(req.query, req.query);
    res.json({ success: true, orders });
  }),

  updateStatus: catchAsync(async (req, res) => {
    const order = await orderService.updateStatus(req.params.id, req.body);
    res.json({ success: true, order });
  }),
};

module.exports = orderController;
