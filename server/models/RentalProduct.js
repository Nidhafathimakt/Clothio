const mongoose = require('mongoose');

const rentalProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, enum: ['dress', 'handbag', 'accessory', 'shoes', 'other'], default: 'dress' },
    brand: { type: String, default: '' },
    images: [{ type: String }],
    pricePerDay: { type: Number, required: true, min: 0 },
    retailPrice: { type: Number, default: 0 },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    stock: { type: Number, default: 1, min: 0 },
    minDays: { type: Number, default: 4 },
    maxDays: { type: Number, default: 8 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RentalProduct', rentalProductSchema);
