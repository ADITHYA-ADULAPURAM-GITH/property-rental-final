const mongoose = require('mongoose');

const leaseSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    monthlyRent: { type: Number, required: true },
    depositPaid: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'expired', 'terminated'], default: 'active' },
    terms: { type: String, default: '' },
    signedByTenant: { type: Boolean, default: false },
    signedByLandlord: { type: Boolean, default: false },
  },
  { timestamps: true }
);

leaseSchema.index({ property: 1, tenant: 1, status: 1 });

module.exports = mongoose.model('Lease', leaseSchema);
