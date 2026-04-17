const Property = require('../models/Property');
const Notification = require('../models/Notification');
const User = require('../models/User');
const apiResponse = require('../utils/apiResponse');

exports.getMyProperties = async (req, res, next) => {
  try {
    const query = { $or: [{ landlordId: req.user._id }, { landlord: req.user._id }] };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const properties = await Property.find(query).populate('currentTenant', 'name email');
    return apiResponse(res, 200, true, 'Properties fetched', properties);
  } catch (error) {
    return next(error);
  }
};

exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('landlord currentTenant', 'name email');
    if (!property) return apiResponse(res, 404, false, 'Property not found');
    return apiResponse(res, 200, true, 'Property fetched', property);
  } catch (error) {
    return next(error);
  }
};

exports.createProperty = async (req, res, next) => {
  try {
    const property = await Property.create({
      ...req.body,
      landlord: req.user._id,
      landlordId: req.user._id,
      isAvailable: true,
    });
    await Notification.create({
      recipient: req.user._id,
      type: 'system',
      title: `Property ${property.title} listed successfully`,
      body: 'Your property has been listed.',
      link: '/landlord/properties',
    });
    return apiResponse(res, 201, true, 'Property created successfully', property);
  } catch (error) {
    return next(error);
  }
};

exports.updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return apiResponse(res, 404, false, 'Property not found');
    const ownerId = (property.landlordId || property.landlord)?.toString();
    if (ownerId !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    Object.assign(property, req.body);
    await property.save();
    return apiResponse(res, 200, true, 'Property updated', property);
  } catch (error) {
    return next(error);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return apiResponse(res, 404, false, 'Property not found');
    const ownerId = (property.landlordId || property.landlord)?.toString();
    if (ownerId !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');
    if (property.status === 'occupied') return apiResponse(res, 400, false, 'Cannot delete occupied property');
    await property.deleteOne();
    return apiResponse(res, 200, true, 'Property deleted successfully');
  } catch (error) {
    return next(error);
  }
};

exports.getAvailableProperties = async (req, res, next) => {
  try {
    const query = { isAvailable: true };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const properties = await Property.find(query).populate('landlordId', 'name email');
    return apiResponse(res, 200, true, 'Available properties fetched', properties);
  } catch (error) {
    return next(error);
  }
};

exports.assignTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.body;
    const property = await Property.findById(req.params.id);
    if (!property) return apiResponse(res, 404, false, 'Property not found');
    const ownerId = (property.landlordId || property.landlord)?.toString();
    if (ownerId !== req.user._id) return apiResponse(res, 403, false, 'Forbidden');

    const tenant = await User.findById(tenantId);
    if (!tenant) return apiResponse(res, 404, false, 'Tenant not found');

    property.currentTenant = tenantId;
    property.status = 'occupied';
    property.isAvailable = false;
    await property.save();

    return apiResponse(res, 200, true, 'Tenant assigned successfully', property);
  } catch (error) {
    return next(error);
  }
};
