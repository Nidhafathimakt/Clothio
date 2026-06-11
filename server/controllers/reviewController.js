const reviewService = require('../services/reviewService');
const catchAsync = require('../utils/catchAsync');

const reviewController = {
  create: catchAsync(async (req, res) => {
    const review = await reviewService.create(req.user._id, req.body);
    res.status(201).json({ success: true, review });
  }),

  getByProduct: catchAsync(async (req, res) => {
    const reviews = await reviewService.getByProduct(req.params.productId, req.query);
    res.json({ success: true, reviews });
  }),

  delete: catchAsync(async (req, res) => {
    const result = await reviewService.delete(req.params.id, req.user._id, req.user.role);
    res.json({ success: true, ...result });
  }),
};

module.exports = reviewController;
