const wishlistService = require('../services/wishlistService');
const catchAsync = require('../utils/catchAsync');

const wishlistController = {
  getWishlist: catchAsync(async (req, res) => {
    const wishlist = await wishlistService.getWishlist(req.user._id);
    res.json({ success: true, wishlist });
  }),

  addProduct: catchAsync(async (req, res) => {
    const wishlist = await wishlistService.addProduct(req.user._id, req.body.productId);
    res.json({ success: true, wishlist });
  }),

  removeProduct: catchAsync(async (req, res) => {
    const wishlist = await wishlistService.removeProduct(req.user._id, req.params.productId);
    res.json({ success: true, wishlist });
  }),

  moveToCart: catchAsync(async (req, res) => {
    const wishlist = await wishlistService.moveToCart(req.user._id, req.params.productId);
    res.json({ success: true, wishlist });
  }),
};

module.exports = wishlistController;
