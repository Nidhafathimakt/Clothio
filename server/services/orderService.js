const orderRepository = require('../repositories/orderRepository');
const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');

const orderService = {
  placeOrder: async (userId, { shippingAddress, paymentMethod = 'cod' }) => {
    const cart = await cartRepository.findByUser(userId);
    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }

    const items = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = await productRepository.findById(item.product._id);
      if (!product || product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for ${product?.name || 'product'}`, 400);
      }

      const price = product.discount
        ? Math.round(product.price * (1 - product.discount / 100) * 100) / 100
        : product.price;

      items.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      });

      totalAmount += price * item.quantity;
      product.stock -= item.quantity;
      await product.save();
    }

    const order = await orderRepository.create({
      user: userId,
      items,
      shippingAddress,
      paymentMethod,
      totalAmount,
    });

    cart.items = [];
    await cartRepository.save(cart);

    return order;
  },

  getUserOrders: (userId, options) => orderRepository.findByUser(userId, options),

  getOrderById: async (id, userId, role) => {
    const order = await orderRepository.findById(id);
    if (!order) throw new AppError('Order not found', 404);
    if (role === 'user' && order.user._id.toString() !== userId.toString()) {
      throw new AppError('Not authorized', 403);
    }
    return order;
  },

  getAllOrders: (filter, options) => orderRepository.findAll(filter, options),

  updateStatus: async (id, { orderStatus, paymentStatus, trackingNumber }) => {
    const data = {};
    if (orderStatus) data.orderStatus = orderStatus;
    if (paymentStatus) data.paymentStatus = paymentStatus;
    if (trackingNumber !== undefined) data.trackingNumber = trackingNumber;

    const order = await orderRepository.updateById(id, data);
    if (!order) throw new AppError('Order not found', 404);
    return order;
  },

  cancelOrder: async (id, userId, role) => {
    const order = await orderRepository.findById(id);
    if (!order) throw new AppError('Order not found', 404);

    if (role === 'user' && order.user._id.toString() !== userId.toString()) {
      throw new AppError('Not authorized', 403);
    }

    if (!['pending', 'processing'].includes(order.orderStatus)) {
      throw new AppError('Order cannot be cancelled at this stage', 400);
    }

    return orderRepository.updateById(id, { orderStatus: 'cancelled' });
  },
};

module.exports = orderService;
