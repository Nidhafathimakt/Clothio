const Cart = require('../models/Cart');

const cartRepository = {
  findByUser: (userId) =>
    Cart.findOne({ user: userId }).populate({
      path: 'items.product',
      populate: { path: 'category', select: 'name slug' },
    }),
  create: (data) => Cart.create(data),
  save: (cart) => cart.save(),
};

module.exports = cartRepository;
