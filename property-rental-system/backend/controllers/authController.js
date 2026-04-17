const User = require('../models/User');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');
const { signAccessToken, signRefreshToken, verifyToken } = require('../utils/generateToken');

const toUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  activeRole: user.activeRole,
  roles: user.roles,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const issueTokens = (user) => {
  const payload = {
    _id: user._id.toString(),
    email: user.email,
    activeRole: user.activeRole,
    roles: user.roles,
  };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken({ _id: user._id.toString() }),
  };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email: email?.toLowerCase() });
    if (existing) return apiResponse(res, 400, false, 'Email already registered');

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      roles: ['tenant', 'landlord'],
      activeRole: 'tenant',
    });

    const { accessToken, refreshToken } = issueTokens(user);
    user.refreshToken = refreshToken;
    await user.save();

    return apiResponse(res, 201, true, 'User registered successfully', {
      user: toUserPayload(user),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) return apiResponse(res, 404, false, 'User not found');

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return apiResponse(res, 401, false, 'Invalid credentials');

    const { accessToken, refreshToken } = issueTokens(user);
    user.refreshToken = refreshToken;
    await user.save();

    return apiResponse(res, 200, true, 'Login successful', {
      user: toUserPayload(user),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return apiResponse(res, 400, false, 'Refresh token is required');
    await User.findOneAndUpdate({ refreshToken }, { $set: { refreshToken: null } });
    return apiResponse(res, 200, true, 'Logged out successfully');
  } catch (error) {
    return next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return apiResponse(res, 400, false, 'Refresh token is required');

    const decoded = verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded._id);
    if (!user || user.refreshToken !== refreshToken) {
      return apiResponse(res, 401, false, 'Invalid refresh token');
    }

    const accessToken = signAccessToken({
      _id: user._id.toString(),
      email: user.email,
      activeRole: user.activeRole,
      roles: user.roles,
    });

    return apiResponse(res, 200, true, 'Access token refreshed', { accessToken });
  } catch (error) {
    return apiResponse(res, 401, false, 'Refresh token expired or invalid');
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    if (!user) return apiResponse(res, 404, false, 'User not found');
    return apiResponse(res, 200, true, 'Profile fetched', user);
  } catch (error) {
    return next(error);
  }
};

exports.switchRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return apiResponse(res, 404, false, 'User not found');

    const nextRole = user.activeRole === 'tenant' ? 'landlord' : 'tenant';
    user.activeRole = nextRole;
    if (!user.roles.includes(nextRole)) user.roles.push(nextRole);
    await user.save();

    await Notification.create({
      recipient: user._id,
      type: 'system',
      title: `You switched to ${nextRole} mode`,
      body: `Your active role is now ${nextRole}.`,
      link: `/${nextRole}/dashboard`,
    });

    return apiResponse(res, 200, true, 'Role switched successfully', toUserPayload(user));
  } catch (error) {
    return next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { ...(name && { name }), ...(phone !== undefined && { phone }), ...(avatar && { avatar }) } },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');
    return apiResponse(res, 200, true, 'Profile updated', user);
  } catch (error) {
    return next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return apiResponse(res, 404, false, 'User not found');

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) return apiResponse(res, 401, false, 'Old password is incorrect');
    user.password = newPassword;
    await user.save();

    return apiResponse(res, 200, true, 'Password changed successfully');
  } catch (error) {
    return next(error);
  }
};
