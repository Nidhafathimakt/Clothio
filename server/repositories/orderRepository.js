const Order = require('../models/Order');

const orderRepository = {
  create: (data) => Order.create(data),
  findById: (id) => Order.findById(id).populate('user', 'name email').populate('items.product'),
  findByUser: (userId, options = {}) => {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;
    return Order.find({ user: userId })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate('items.product');
  },
  findAll: (filter = {}, options = {}) => {
    const { page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;
    return Order.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email');
  },
  count: (filter = {}) => Order.countDocuments(filter),
  updateById: (id, data) => Order.findByIdAndUpdate(id, data, { new: true }),
  aggregateRevenue: () =>
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, totalOrders: { $sum: 1 } } },
    ]),
};

module.exports = orderRepository;
