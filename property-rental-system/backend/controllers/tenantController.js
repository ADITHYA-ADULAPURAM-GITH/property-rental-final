const Lease = require('../models/Lease');
const apiResponse = require('../utils/apiResponse');

exports.getMyLandlord = async (req, res, next) => {
  try {
    const lease = await Lease.findOne({ tenant: req.user._id, status: 'active' }).populate('landlord', 'name email phone avatar');
    return apiResponse(res, 200, true, 'Tenant landlord fetched', lease?.landlord || null);
  } catch (error) {
    return next(error);
  }
};
