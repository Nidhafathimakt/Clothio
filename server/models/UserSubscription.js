const mongoose = require('mongoose');

const userSubscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'expired', 'pending'],
      default: 'pending',
    },
    startDate: { type: Date },
    endDate: { type: Date },
    autoRenew: { type: Boolean, default: true },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

userSubscriptionSchema.methods.isActive = function isActive() {
  return this.status === 'active' && this.endDate && new Date() < this.endDate;
};

module.exports = mongoose.model('UserSubscription', userSubscriptionSchema);
