const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const orderRepository = require('../repositories/orderRepository');
const AppError = require('../utils/AppError');

const adminService = {
  getDashboardStats: async () => {
    const [totalUsers, totalProducts, totalOrders, revenueData] = await Promise.all([
      userRepository.count({ role: 'user' }),
      productRepository.count({}),
      orderRepository.count({}),
      orderRepository.aggregateRevenue(),
    ]);

    const revenue = revenueData[0]?.totalRevenue || 0;

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenue,
    };
  },

  getUsers: (options) =>
    userRepository.findAll({ role: 'user' }, options),

  updateUserStatus: async (id, status) => {
    const user = await userRepository.findById(id);
    if (!user || user.role !== 'user') throw new AppError('User not found', 404);
    return userRepository.updateById(id, { status });
  },
};

module.exports = adminService;
