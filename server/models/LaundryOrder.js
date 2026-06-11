const mongoose = require('mongoose');

const laundryOrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    serviceType: {
      type: String,
      enum: ['dry_cleaning', 'wash_fold', 'specialty_care'],
      required: true,
    },
    pickupDate: { type: Date, required: true },
    pickupTime: { type: String, required: true },
    deliveryDate: { type: Date },
    deliveryTime: { type: String },
    itemCount: { type: Number, default: 1, min: 1 },
    weight: { type: Number, default: 0 },
    specialInstructions: { type: String, default: '' },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      phone: String,
    },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['scheduled', 'picked_up', 'processing', 'ready', 'delivered', 'cancelled'],
      default: 'scheduled',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('LaundryOrder', laundryOrderSchema);
