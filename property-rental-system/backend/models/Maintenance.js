const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['plumbing', 'electrical', 'hvac', 'appliance', 'structural', 'other'],
      default: 'other',
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'emergency'], default: 'medium' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },
    images: { type: [String], default: [] },
    landlordNote: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

maintenanceSchema.index({ landlord: 1, status: 1, priority: 1 });

module.exports = mongoose.model('Maintenance', maintenanceSchema);
