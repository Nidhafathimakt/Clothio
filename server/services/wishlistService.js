const wishlistRepository = require('../repositories/wishlistRepository');
const productRepository = require('../repositories/productRepository');
const cartService = require('./cartService');
const AppError = require('../utils/AppError');

const getOrCreateWishlist = async (userId) => {
  let wishlist = await wishlistRepository.findByUser(userId);
  if (!wishlist) {
    wishlist = await wishlistRepository.create({ user: userId, products: [] });
    wishlist = await wishlistRepository.findByUser(userId);
  }
  return wishlist;
};

const wishlistService = {
  getWishlist: (userId) => getOrCreateWishlist(userId),

  addProduct: async (userId, productId) => {
    const product = await productRepository.findById(productId);
    if (!product) throw new AppError('Product not found', 404);

    const wishlist = await getOrCreateWishlist(userId);
    if (!wishlist.products.some((p) => p._id.toString() === productId)) {
      wishlist.products.push(productId);
      await wishlistRepository.save(wishlist);
    }
    return wishlistRepository.findByUser(userId);
  },

  removeProduct: async (userId, productId) => {
    const wishlist = await getOrCreateWishlist(userId);
    wishlist.products = wishlist.products.filter((p) => p._id.toString() !== productId);
    await wishlistRepository.save(wishlist);
    return wishlistRepository.findByUser(userId);
  },

  moveToCart: async (userId, productId) => {
    await cartService.addItem(userId, { productId, quantity: 1 });
    return wishlistService.removeProduct(userId, productId);
  },
};

module.exports = wishlistService;
