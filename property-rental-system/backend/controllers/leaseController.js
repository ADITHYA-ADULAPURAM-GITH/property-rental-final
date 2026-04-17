const Lease = require('../models/Lease');
const Property = require('../models/Property');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

exports.createLease = async (req, res, next) => {
  try {
    const lease = await Lease.create({ ...req.body, landlord: req.user._id });
    await Property.findByIdAndUpdate(lease.property, { status: 'occupied', currentTenant: lease.tenant });

    await Notification.create({
      recipient: lease.tenant,
      type: 'system',
      title: 'New rental assigned',
      body: 'A landlord has assigned you a property lease.',
      link: '/tenant/lease',
    });
    return apiResponse(res, 201, true, 'Lease created successfully', lease);
  } catch (error) {
    return next(error);
  }
};

exports.getMyLease = async (req, res, next) => {
  try {
    const lease = await Lease.findOne({ tenant: req.user._id, status: 'active' }).populate('property landlord', 'title name address');
    return apiResponse(res, 200, true, 'Lease fetched', lease);
  } catch (error) {
    return next(error);
  }
};

exports.getLeaseById = async (req, res, next) => {
  try {
    const lease = await Lease.findById(req.params.id).populate('property tenant landlord');
    if (!lease) return apiResponse(res, 404, false, 'Lease not found');
    return apiResponse(res, 200, true, 'Lease fetched', lease);
  } catch (error) {
    return next(error);
  }
};

exports.getLandlordLeases = async (req, res, next) => {
  try {
    const query = { landlord: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const leases = await Lease.find(query).populate('property tenant', 'title name email');
    return apiResponse(res, 200, true, 'Leases fetched', leases);
  } catch (error) {
    return next(error);
  }
};

exports.terminateLease = async (req, res, next) => {
  try {
    const lease = await Lease.findById(req.params.id);
    if (!lease) return apiResponse(res, 404, false, 'Lease not found');
    if (lease.landlord.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    lease.status = 'terminated';
    await lease.save();
    await Property.findByIdAndUpdate(lease.property, { status: 'available', currentTenant: null });
    return apiResponse(res, 200, true, 'Lease terminated', lease);
  } catch (error) {
    return next(error);
  }
};

exports.signLease = async (req, res, next) => {
  try {
    const lease = await Lease.findById(req.params.id);
    if (!lease) return apiResponse(res, 404, false, 'Lease not found');
    if (lease.tenant.toString() === req.user._id) lease.signedByTenant = true;
    if (lease.landlord.toString() === req.user._id) lease.signedByLandlord = true;
    await lease.save();
    return apiResponse(res, 200, true, 'Lease signed successfully', lease);
  } catch (error) {
    return next(error);
  }
};
