const userRepository = require('../repositories/userRepository');
const orderRepository = require('../repositories/orderRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');

const superAdminService = {
  createAdmin: async ({ name, email, phone, password }) => {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new AppError('Email already registered', 400);

    return userRepository.create({
      name,
      email,
      phone,
      password,
      role: 'admin',
    });
  },

  getAdmins: () => userRepository.findAll({ role: 'admin' }),

  deleteAdmin: async (id) => {
    const admin = await userRepository.findById(id);
    if (!admin || admin.role !== 'admin') throw new AppError('Admin not found', 404);
    await userRepository.deleteById(id);
    return { message: 'Admin deleted successfully' };
  },

  getSystemAnalytics: async () => {
    const [totalUsers, totalAdmins, totalProducts, totalOrders, revenueData] = await Promise.all([
      userRepository.count({ role: 'user' }),
      userRepository.count({ role: 'admin' }),
      productRepository.count({}),
      orderRepository.count({}),
      orderRepository.aggregateRevenue(),
    ]);

    return {
      totalUsers,
      totalAdmins,
      totalProducts,
      totalOrders,
      totalRevenue: revenueData[0]?.totalRevenue || 0,
    };
  },

  getAllUsers: (options) => userRepository.findAll({}, options),
};

module.exports = superAdminService;
