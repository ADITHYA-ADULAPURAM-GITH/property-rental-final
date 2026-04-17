const RentalRequest = require('../models/RentalRequest');
const Property = require('../models/Property');
const Lease = require('../models/Lease');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

exports.createRequest = async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) return apiResponse(res, 404, false, 'Property not found');
    if (!property.isAvailable) return apiResponse(res, 400, false, 'Property is no longer available');
    const landlordRef = property.landlordId || property.landlord;
    if (landlordRef?.toString() === req.user._id) return apiResponse(res, 400, false, 'Cannot request your own property');

    const existing = await RentalRequest.findOne({
      tenantId: req.user._id,
      propertyId,
      status: 'pending',
    });
    if (existing) return apiResponse(res, 400, false, 'Request already pending for this property');

    const request = await RentalRequest.create({
      tenantId: req.user._id,
      landlordId: landlordRef,
      propertyId: property._id,
    });

    await Notification.create({
      recipient: landlordRef,
      type: 'system',
      title: 'New rental request received',
      body: `You received a rental request for ${property.title}.`,
      link: '/landlord/dashboard',
    });

    return apiResponse(res, 201, true, 'Rental request created', request);
  } catch (error) {
    return next(error);
  }
};

exports.getLandlordRequests = async (req, res, next) => {
  try {
    const query = { landlordId: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const requests = await RentalRequest.find(query)
      .populate('tenantId', 'name email avatar')
      .populate('propertyId', 'title rentAmount address')
      .sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Landlord rental requests fetched', requests);
  } catch (error) {
    return next(error);
  }
};

exports.getTenantRequests = async (req, res, next) => {
  try {
    const query = { tenantId: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const requests = await RentalRequest.find(query)
      .populate('propertyId', 'title rentAmount address')
      .populate('landlordId', 'name email avatar')
      .sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Tenant rental requests fetched', requests);
  } catch (error) {
    return next(error);
  }
};

exports.updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return apiResponse(res, 400, false, 'Status must be approved or rejected');
    }

    const request = await RentalRequest.findById(req.params.id);
    if (!request) return apiResponse(res, 404, false, 'Rental request not found');
    if (request.landlordId.toString() !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    if (request.status !== 'pending') return apiResponse(res, 400, false, 'Request already processed');

    const property = await Property.findById(request.propertyId);
    if (!property) return apiResponse(res, 404, false, 'Property not found');

    request.status = status;
    await request.save();

    if (status === 'approved') {
      await Lease.create({
        property: property._id,
        tenant: request.tenantId,
        landlord: request.landlordId,
        startDate: new Date(),
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        monthlyRent: property.rentAmount,
        status: 'active',
      });

      property.currentTenant = request.tenantId;
      property.status = 'occupied';
      property.isAvailable = false;
      await property.save();

      await RentalRequest.updateMany(
        { propertyId: property._id, _id: { $ne: request._id }, status: 'pending' },
        { $set: { status: 'rejected' } }
      );
    }

    await Notification.create({
      recipient: request.tenantId,
      type: 'system',
      title: `Rental request ${status}`,
      body: `Your request for ${property.title} has been ${status}.`,
      link: '/tenant/dashboard',
    });

    return apiResponse(res, 200, true, 'Rental request updated', request);
  } catch (error) {
    return next(error);
  }
};
