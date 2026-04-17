const Lease = require('../models/Lease');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

const currentMonth = () => new Date().toISOString().slice(0, 7);

exports.submitPayment = async (req, res, next) => {
  try {
    const lease = await Lease.findOne({ tenant: req.user._id, status: 'active' }).populate('tenant', 'name');
    if (!lease) return apiResponse(res, 404, false, 'No active lease found');

    const month = req.body.month || currentMonth();
    const existing = await Payment.findOne({ lease: lease._id, month });
    if (existing) return apiResponse(res, 400, false, 'Payment already exists for this month');

    const payment = await Payment.create({
      lease: lease._id,
      tenant: lease.tenant._id,
      landlord: lease.landlord,
      property: lease.property,
      amount: req.body.amount || lease.monthlyRent,
      paymentDate: new Date(),
      dueDate: req.body.dueDate || new Date(),
      status: 'paid',
      method: 'mock',
      transactionId: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
      month,
      notes: req.body.notes || '',
    });

    await Notification.insertMany([
      {
        recipient: lease.landlord,
        type: 'payment_received',
        title: `Rent received from ${lease.tenant.name}`,
        body: `Payment of ${payment.amount} received for ${month}`,
        link: '/landlord/rent',
      },
      {
        recipient: lease.tenant._id,
        type: 'rent_due',
        title: `Payment successful for ${month}`,
        body: 'Your rent payment has been recorded successfully.',
        link: '/tenant/rent',
      },
    ]);
    return apiResponse(res, 201, true, 'Payment submitted successfully', payment);
  } catch (error) {
    return next(error);
  }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const query = { tenant: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const payments = await Payment.find(query).sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Payments fetched', payments);
  } catch (error) {
    return next(error);
  }
};

exports.getLandlordPayments = async (req, res, next) => {
  try {
    const query = { landlord: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const payments = await Payment.find(query).populate('tenant property', 'name title').sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Payments fetched', payments);
  } catch (error) {
    return next(error);
  }
};

exports.getLandlordPendingPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({
      landlord: req.user._id,
      status: { $in: ['pending', 'overdue'] },
    }).sort({ dueDate: 1 });
    return apiResponse(res, 200, true, 'Pending payments fetched', payments);
  } catch (error) {
    return next(error);
  }
};

exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('tenant landlord property lease');
    if (!payment) return apiResponse(res, 404, false, 'Payment not found');
    return apiResponse(res, 200, true, 'Payment fetched', payment);
  } catch (error) {
    return next(error);
  }
};

exports.generateDuePayments = async (req, res, next) => {
  try {
    const leases = await Lease.find({ landlord: req.user._id, status: 'active' });
    const month = currentMonth();
    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 1, 1);
    dueDate.setHours(0, 0, 0, 0);

    let createdCount = 0;
    for (const lease of leases) {
      const exists = await Payment.findOne({ lease: lease._id, month });
      if (!exists) {
        await Payment.create({
          lease: lease._id,
          tenant: lease.tenant,
          landlord: lease.landlord,
          property: lease.property,
          amount: lease.monthlyRent,
          dueDate,
          status: 'pending',
          method: 'mock',
          month,
        });
        createdCount += 1;
      }
    }

    return apiResponse(res, 200, true, 'Due payments generated', { createdCount });
  } catch (error) {
    return next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return apiResponse(res, 404, false, 'Payment not found');
    if (payment.landlord.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    payment.status = 'paid';
    await payment.save();
    return apiResponse(res, 200, true, 'Payment verified', payment);
  } catch (error) {
    return next(error);
  }
};
