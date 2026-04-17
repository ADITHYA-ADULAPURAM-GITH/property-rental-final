const mongoose = require('mongoose');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');

const buildConversationId = (a, b) => [a.toString(), b.toString()].sort().join('_');

exports.sendMessage = async (req, res, next) => {
  try {
    const { receiver, content, property } = req.body;
    const conversationId = buildConversationId(req.user._id, receiver);
    const message = await Message.create({
      conversationId,
      sender: req.user._id,
      receiver,
      property: property || null,
      content,
    });

    await Notification.create({
      recipient: receiver,
      type: 'message',
      title: 'New message received',
      body: content.slice(0, 120),
      link: `/${req.user.activeRole}/messages`,
    });
    return apiResponse(res, 201, true, 'Message sent', message);
  } catch (error) {
    return next(error);
  }
};

exports.getConversations = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);
    const conversations = await Message.aggregate([
      { $match: { $or: [{ sender: userObjectId }, { receiver: userObjectId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$conversationId',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$receiver', userObjectId] }, { $eq: ['$isRead', false] }] }, 1, 0],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);
    return apiResponse(res, 200, true, 'Conversations fetched', conversations);
  } catch (error) {
    return next(error);
  }
};

exports.getConversationWithUser = async (req, res, next) => {
  try {
    const conversationId = buildConversationId(req.user._id, req.params.userId);
    const query = { conversationId };
    if (req.query.since) query.updatedAt = { $gt: new Date(req.query.since) };
    const messages = await Message.find(query).sort({ createdAt: 1 });
    return apiResponse(res, 200, true, 'Messages fetched', messages);
  } catch (error) {
    return next(error);
  }
};

exports.markConversationRead = async (req, res, next) => {
  try {
    await Message.updateMany(
      { conversationId: req.params.conversationId, receiver: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return apiResponse(res, 200, true, 'Conversation marked as read');
  } catch (error) {
    return next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user._id, isRead: false });
    return apiResponse(res, 200, true, 'Unread message count fetched', { count });
  } catch (error) {
    return next(error);
  }
};
