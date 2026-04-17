const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.activeRole)) {
      return res.status(403).json({ success: false, message: 'Forbidden: insufficient role', data: null });
    }
    return next();
  };

module.exports = requireRole;
