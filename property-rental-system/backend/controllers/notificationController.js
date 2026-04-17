const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

exports.getMyNotifications = async (req, res, next) => {
  try {
    const query = { recipient: req.user._id };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    return apiResponse(res, 200, true, 'Notifications fetched', notifications);
  } catch (error) {
    return next(error);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!notification) return apiResponse(res, 404, false, 'Notification not found');
    return apiResponse(res, 200, true, 'Notification marked as read', notification);
  } catch (error) {
    return next(error);
  }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { $set: { isRead: true } });
    return apiResponse(res, 200, true, 'All notifications marked as read');
  } catch (error) {
    return next(error);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const deleted = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
    if (!deleted) return apiResponse(res, 404, false, 'Notification not found');
    return apiResponse(res, 200, true, 'Notification deleted');
  } catch (error) {
    return next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    return apiResponse(res, 200, true, 'Unread notification count fetched', { count });
  } catch (error) {
    return next(error);
  }
};
