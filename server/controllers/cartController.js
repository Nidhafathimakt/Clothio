const cartService = require('../services/cartService');
const catchAsync = require('../utils/catchAsync');

const cartController = {
  getCart: catchAsync(async (req, res) => {
    const cart = await cartService.getCart(req.user._id);
    res.json({ success: true, cart });
  }),

  addItem: catchAsync(async (req, res) => {
    const cart = await cartService.addItem(req.user._id, req.body);
    res.json({ success: true, cart });
  }),

  updateItem: catchAsync(async (req, res) => {
    const cart = await cartService.updateItem(req.user._id, req.params.itemId, req.body.quantity);
    res.json({ success: true, cart });
  }),

  removeItem: catchAsync(async (req, res) => {
    const cart = await cartService.removeItem(req.user._id, req.params.itemId);
    res.json({ success: true, cart });
  }),

  clearCart: catchAsync(async (req, res) => {
    const cart = await cartService.clearCart(req.user._id);
    res.json({ success: true, cart });
  }),
};

module.exports = cartController;
