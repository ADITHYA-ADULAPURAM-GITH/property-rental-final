const User = require('../models/User');
const apiResponse = require('../utils/apiResponse');

exports.getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role ? { roles: role } : {};
    const users = await User.find(query).select('-password -refreshToken').sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Users fetched', users);
  } catch (error) {
    return next(error);
  }
};
