const Review = require('../models/Review');

const reviewRepository = {
  create: (data) => Review.create(data),
  findByProduct: (productId, options = {}) => {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;
    return Review.find({ product: productId })
      .populate('user', 'name profileImage')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);
  },
  findByUserAndProduct: (userId, productId) => Review.findOne({ user: userId, product: productId }),
  deleteById: (id) => Review.findByIdAndDelete(id),
};

module.exports = reviewRepository;
