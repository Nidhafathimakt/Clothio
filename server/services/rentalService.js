const RentalProduct = require('../models/RentalProduct');
const RentalOrder = require('../models/RentalOrder');
const Payment = require('../models/Payment');
const razorpayService = require('./razorpayService');
const AppError = require('../utils/AppError');

const rentalService = {
  getProducts: (filter = {}) => RentalProduct.find({ isActive: true, ...filter }).sort('-isFeatured'),

  getProductById: async (id) => {
    const product = await RentalProduct.findById(id);
    if (!product) throw new AppError('Rental product not found', 404);
    return product;
  },

  createProduct: (data) => RentalProduct.create(data),

  updateProduct: async (id, data) => {
    const product = await RentalProduct.findByIdAndUpdate(id, data, { new: true });
    if (!product) throw new AppError('Rental product not found', 404);
    return product;
  },

  deleteProduct: async (id) => {
    const product = await RentalProduct.findByIdAndDelete(id);
    if (!product) throw new AppError('Rental product not found', 404);
    return { message: 'Deleted' };
  },

  bookRental: async (userId, { productId, startDate, durationDays, size, color, shippingAddress }) => {
    const product = await RentalProduct.findById(productId);
    if (!product || !product.isActive) throw new AppError('Product not available', 404);
    if (product.stock < 1) throw new AppError('Out of stock', 400);

    const days = Number(durationDays);
    if (days < product.minDays || days > product.maxDays) {
      throw new AppError(`Rental duration must be ${product.minDays}-${product.maxDays} days`, 400);
    }

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    const returnDate = new Date(end);
    returnDate.setDate(returnDate.getDate() + 1);

    const totalAmount = product.pricePerDay * days;

    const order = await razorpayService.createOrder({
      amount: totalAmount,
      receipt: `rental_${userId}_${Date.now()}`,
      notes: { type: 'rental', productId },
    });

    const rental = await RentalOrder.create({
      user: userId,
      product: productId,
      productName: product.name,
      productImage: product.images?.[0] || '',
      startDate: start,
      endDate: end,
      returnDate,
      durationDays: days,
      size,
      color,
      pricePerDay: product.pricePerDay,
      totalAmount,
      shippingAddress,
      razorpayOrderId: order.id,
    });

    await Payment.create({
      user: userId,
      type: 'rental',
      referenceId: rental._id,
      amount: totalAmount,
      status: 'created',
      razorpayOrderId: order.id,
      description: `Rental: ${product.name}`,
    });

    return { rental, order, keyId: razorpayService.getKeyId() };
  },

  confirmPayment: async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const valid = razorpayService.verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
    if (!valid) throw new AppError('Payment verification failed', 400);

    const rental = await RentalOrder.findOne({ user: userId, razorpayOrderId });
    if (!rental) throw new AppError('Rental order not found', 404);

    rental.status = 'confirmed';
    rental.paymentStatus = 'paid';
    rental.razorpayPaymentId = razorpayPaymentId;
    await rental.save();

    await RentalProduct.findByIdAndUpdate(rental.product, { $inc: { stock: -1 } });

    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      { status: 'paid', razorpayPaymentId, razorpaySignature }
    );

    return rental;
  },

  getUserRentals: (userId) =>
    RentalOrder.find({ user: userId }).populate('product').sort('-createdAt'),

  getAllRentals: () => RentalOrder.find().populate('user', 'name email').populate('product').sort('-createdAt'),

  updateStatus: async (id, status) => {
    const rental = await RentalOrder.findByIdAndUpdate(id, { status }, { new: true });
    if (!rental) throw new AppError('Rental not found', 404);
    return rental;
  },

  cancelRental: async (id, userId, role) => {
    const rental = await RentalOrder.findById(id);
    if (!rental) throw new AppError('Rental not found', 404);
    if (role === 'user' && rental.user.toString() !== userId.toString()) {
      throw new AppError('Not authorized', 403);
    }
    if (!['pending', 'confirmed'].includes(rental.status)) {
      throw new AppError('Cannot cancel at this stage', 400);
    }
    rental.status = 'cancelled';
    await rental.save();
    if (rental.paymentStatus === 'paid') {
      await RentalProduct.findByIdAndUpdate(rental.product, { $inc: { stock: 1 } });
    }
    return rental;
  },
};

module.exports = rentalService;
