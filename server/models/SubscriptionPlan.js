const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, default: 30 },
    benefits: [{ type: String }],
    features: {
      aiStylist: { type: Boolean, default: false },
      prioritySupport: { type: Boolean, default: false },
      freeShipping: { type: Boolean, default: false },
      rentalDiscount: { type: Number, default: 0 },
      laundryDiscount: { type: Number, default: 0 },
    },
    isActive: { type: Boolean, default: true },
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
