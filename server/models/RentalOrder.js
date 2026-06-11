const mongoose = require('mongoose');

const rentalOrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'RentalProduct', required: true },
    productName: String,
    productImage: String,
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    durationDays: { type: Number, required: true },
    size: String,
    color: String,
    pricePerDay: Number,
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'delivered', 'returned', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      phone: String,
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    trackingNumber: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RentalOrder', rentalOrderSchema);
