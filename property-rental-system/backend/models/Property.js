const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['apartment', 'house', 'studio', 'villa'] },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      zip: { type: String, default: '' },
      country: { type: String, default: '' },
    },
    rentAmount: { type: Number, required: true },
    depositAmount: { type: Number, default: 0 },
    bedrooms: { type: Number, default: 0 },
    bathrooms: { type: Number, default: 0 },
    areaSqFt: { type: Number, default: 0 },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    status: { type: String, enum: ['available', 'occupied', 'maintenance'], default: 'available' },
    currentTenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

propertySchema.index({ status: 1, landlord: 1 });
propertySchema.index({ isAvailable: 1, updatedAt: -1 });

module.exports = mongoose.model('Property', propertySchema);
