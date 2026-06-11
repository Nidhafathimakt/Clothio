const Wishlist = require('../models/Wishlist');

const wishlistRepository = {
  findByUser: (userId) =>
    Wishlist.findOne({ user: userId }).populate({
      path: 'products',
      populate: { path: 'category', select: 'name slug' },
    }),
  create: (data) => Wishlist.create(data),
  save: (wishlist) => wishlist.save(),
};

module.exports = wishlistRepository;
