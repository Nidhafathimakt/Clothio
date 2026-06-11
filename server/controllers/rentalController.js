const rentalService = require('../services/rentalService');
const catchAsync = require('../utils/catchAsync');

module.exports = {
  getProducts: catchAsync(async (req, res) => {
    const products = await rentalService.getProducts(req.query);
    res.json({ success: true, products });
  }),

  getProductById: catchAsync(async (req, res) => {
    const product = await rentalService.getProductById(req.params.id);
    res.json({ success: true, product });
  }),

  createProduct: catchAsync(async (req, res) => {
    const product = await rentalService.createProduct(req.body);
    res.status(201).json({ success: true, product });
  }),

  updateProduct: catchAsync(async (req, res) => {
    const product = await rentalService.updateProduct(req.params.id, req.body);
    res.json({ success: true, product });
  }),

  deleteProduct: catchAsync(async (req, res) => {
    const result = await rentalService.deleteProduct(req.params.id);
    res.json({ success: true, ...result });
  }),

  bookRental: catchAsync(async (req, res) => {
    const result = await rentalService.bookRental(req.user._id, req.body);
    res.status(201).json({ success: true, ...result });
  }),

  confirmPayment: catchAsync(async (req, res) => {
    const rental = await rentalService.confirmPayment(req.user._id, req.body);
    res.json({ success: true, rental });
  }),

  getMyRentals: catchAsync(async (req, res) => {
    const rentals = await rentalService.getUserRentals(req.user._id);
    res.json({ success: true, rentals });
  }),

  getAllRentals: catchAsync(async (req, res) => {
    const rentals = await rentalService.getAllRentals();
    res.json({ success: true, rentals });
  }),

  updateStatus: catchAsync(async (req, res) => {
    const rental = await rentalService.updateStatus(req.params.id, req.body.status);
    res.json({ success: true, rental });
  }),

  cancelRental: catchAsync(async (req, res) => {
    const rental = await rentalService.cancelRental(req.params.id, req.user._id, req.user.role);
    res.json({ success: true, rental });
  }),
};
