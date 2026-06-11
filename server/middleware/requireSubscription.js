const subscriptionService = require('../services/subscriptionService');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const requireSubscription = catchAsync(async (req, res, next) => {
  const isPremium = await subscriptionService.isPremiumUser(req.user._id);
  if (!isPremium && !['admin', 'superAdmin'].includes(req.user.role)) {
    throw new AppError('Premium subscription required for this feature', 403);
  }
  next();
});

module.exports = requireSubscription;
