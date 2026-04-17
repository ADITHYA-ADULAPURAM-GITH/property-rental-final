const mongoose = require('mongoose');

const rentalRequestSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  },
  { timestamps: true }
);

rentalRequestSchema.index({ tenantId: 1, propertyId: 1, status: 1 });
rentalRequestSchema.index({ landlordId: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model('RentalRequest', rentalRequestSchema);
