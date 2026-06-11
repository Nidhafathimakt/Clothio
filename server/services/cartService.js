const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');

const getOrCreateCart = async (userId) => {
  let cart = await cartRepository.findByUser(userId);
  if (!cart) {
    cart = await cartRepository.create({ user: userId, items: [] });
    cart = await cartRepository.findByUser(userId);
  }
  return cart;
};

const cartService = {
  getCart: (userId) => getOrCreateCart(userId),

  addItem: async (userId, { productId, quantity = 1, size = '', color = '' }) => {
    const product = await productRepository.findById(productId);
    if (!product || !product.isActive) throw new AppError('Product not found', 404);

    const cart = await getOrCreateCart(userId);
    const existingIndex = cart.items.findIndex(
      (item) =>
        item.product._id.toString() === productId &&
        item.size === size &&
        item.color === color
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity, size, color });
    }

    await cartRepository.save(cart);
    return cartRepository.findByUser(userId);
  },

  updateItem: async (userId, itemId, quantity) => {
    const cart = await getOrCreateCart(userId);
    const item = cart.items.id(itemId);
    if (!item) throw new AppError('Cart item not found', 404);

    if (quantity <= 0) {
      item.deleteOne();
    } else {
      item.quantity = quantity;
    }

    await cartRepository.save(cart);
    return cartRepository.findByUser(userId);
  },

  removeItem: async (userId, itemId) => {
    const cart = await getOrCreateCart(userId);
    const item = cart.items.id(itemId);
    if (!item) throw new AppError('Cart item not found', 404);
    item.deleteOne();
    await cartRepository.save(cart);
    return cartRepository.findByUser(userId);
  },

  clearCart: async (userId) => {
    const cart = await getOrCreateCart(userId);
    cart.items = [];
    await cartRepository.save(cart);
    return cart;
  },
};

module.exports = cartService;
