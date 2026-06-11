const reviewRepository = require('../repositories/reviewRepository');
const productRepository = require('../repositories/productRepository');
const Review = require('../models/Review');
const AppError = require('../utils/AppError');

const updateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await productRepository.updateById(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews,
    });
  }
};

const reviewService = {
  create: async (userId, { productId, rating, comment }) => {
    const existing = await reviewRepository.findByUserAndProduct(userId, productId);
    if (existing) throw new AppError('You already reviewed this product', 400);

    const review = await reviewRepository.create({
      user: userId,
      product: productId,
      rating,
      comment,
    });

    await updateProductRating(productId);
    return review;
  },

  getByProduct: (productId, options) => reviewRepository.findByProduct(productId, options),

  delete: async (id, userId, role) => {
    const review = await Review.findById(id);
    if (!review) throw new AppError('Review not found', 404);
    if (role === 'user' && review.user.toString() !== userId.toString()) {
      throw new AppError('Not authorized', 403);
    }
    const productId = review.product;
    await reviewRepository.deleteById(id);
    await updateProductRating(productId);
    return { message: 'Review deleted' };
  },
};

module.exports = reviewService;
