const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    lease: { type: mongoose.Schema.Types.ObjectId, ref: 'Lease', required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    amount: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['paid', 'pending', 'overdue', 'failed'], default: 'pending' },
    method: { type: String, enum: ['cash', 'bank_transfer', 'razorpay', 'mock'], default: 'mock' },
    transactionId: { type: String, default: '' },
    month: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

paymentSchema.index({ lease: 1, month: 1 }, { unique: true });
paymentSchema.index({ landlord: 1, status: 1, month: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
