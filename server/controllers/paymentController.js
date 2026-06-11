const paymentService = require('../services/paymentService');
const catchAsync = require('../utils/catchAsync');

module.exports = {
  getMyPayments: catchAsync(async (req, res) => {
    const payments = await paymentService.getUserPayments(req.user._id);
    res.json({ success: true, payments });
  }),

  getAllPayments: catchAsync(async (req, res) => {
    const payments = await paymentService.getAllPayments();
    res.json({ success: true, payments });
  }),

  createPayment: catchAsync(async (req, res) => {
    const result = await paymentService.createProductPayment(req.user._id, req.body);
    res.status(201).json({ success: true, ...result });
  }),

  verifyPayment: catchAsync(async (req, res) => {
    const payment = await paymentService.verifyPayment(req.user._id, req.body);
    res.json({ success: true, payment });
  }),

  refund: catchAsync(async (req, res) => {
    const payment = await paymentService.refundPayment(req.params.id);
    res.json({ success: true, payment });
  }),
};
