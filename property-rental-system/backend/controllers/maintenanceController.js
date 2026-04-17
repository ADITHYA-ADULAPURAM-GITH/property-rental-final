const Maintenance = require('../models/Maintenance');
const Lease = require('../models/Lease');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

exports.createRequest = async (req, res, next) => {
  try {
    const lease = await Lease.findOne({ tenant: req.user._id, status: 'active' });
    if (!lease) return apiResponse(res, 400, false, 'No active lease found');

    const request = await Maintenance.create({
      ...req.body,
      property: lease.property,
      tenant: lease.tenant,
      landlord: lease.landlord,
    });

    await Notification.create({
      recipient: lease.landlord,
      type: 'maintenance_update',
      title: `New ${request.priority} maintenance request: ${request.title}`,
      body: request.description,
      link: '/landlord/maintenance',
    });
    return apiResponse(res, 201, true, 'Maintenance request created', request);
  } catch (error) {
    return next(error);
  }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const query = { tenant: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const requests = await Maintenance.find(query).sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Requests fetched', requests);
  } catch (error) {
    return next(error);
  }
};

exports.getLandlordRequests = async (req, res, next) => {
  try {
    const query = { landlord: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const requests = await Maintenance.find(query).populate('tenant property', 'name title');
    return apiResponse(res, 200, true, 'Requests fetched', requests);
  } catch (error) {
    return next(error);
  }
};

exports.getRequestById = async (req, res, next) => {
  try {
    const request = await Maintenance.findById(req.params.id).populate('tenant landlord property');
    if (!request) return apiResponse(res, 404, false, 'Maintenance request not found');
    return apiResponse(res, 200, true, 'Request fetched', request);
  } catch (error) {
    return next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const request = await Maintenance.findById(req.params.id);
    if (!request) return apiResponse(res, 404, false, 'Maintenance request not found');
    if (request.landlord.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');

    request.status = req.body.status || request.status;
    if (req.body.landlordNote !== undefined) request.landlordNote = req.body.landlordNote;
    if (request.status === 'resolved') request.resolvedAt = new Date();
    await request.save();

    await Notification.create({
      recipient: request.tenant,
      type: 'maintenance_update',
      title: `Your maintenance request '${request.title}' is now ${request.status}`,
      body: request.landlordNote || 'Status updated by landlord.',
      link: '/tenant/maintenance',
    });
    return apiResponse(res, 200, true, 'Maintenance status updated', request);
  } catch (error) {
    return next(error);
  }
};

exports.updateRequest = async (req, res, next) => {
  try {
    const request = await Maintenance.findById(req.params.id);
    if (!request) return apiResponse(res, 404, false, 'Maintenance request not found');
    if (request.tenant.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    if (request.status !== 'pending') return apiResponse(res, 400, false, 'Only pending requests can be edited');
    Object.assign(request, req.body);
    await request.save();
    return apiResponse(res, 200, true, 'Maintenance request updated', request);
  } catch (error) {
    return next(error);
  }
};

exports.deleteRequest = async (req, res, next) => {
  try {
    const request = await Maintenance.findById(req.params.id);
    if (!request) return apiResponse(res, 404, false, 'Maintenance request not found');
    if (request.tenant.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    if (request.status !== 'pending') return apiResponse(res, 400, false, 'Only pending requests can be deleted');
    await request.deleteOne();
    return apiResponse(res, 200, true, 'Maintenance request deleted');
  } catch (error) {
    return next(error);
  }
};
