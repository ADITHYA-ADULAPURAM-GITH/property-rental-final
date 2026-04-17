const { verifyToken } = require('../utils/generateToken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: token missing', data: null });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded._id).select('_id email activeRole roles');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized: user no longer exists', data: null });
    }
    req.user = {
      _id: user._id.toString(),
      email: user.email,
      activeRole: user.activeRole,
      roles: user.roles,
    };
    return next();
  } catch (_error) {
    return res.status(401).json({ success: false, message: 'Unauthorized: invalid or expired token', data: null });
  }
};

module.exports = authMiddleware;
