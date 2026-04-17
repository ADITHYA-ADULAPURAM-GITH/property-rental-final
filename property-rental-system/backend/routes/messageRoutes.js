const express = require('express');
const auth = require('../middleware/authMiddleware');
const controller = require('../controllers/messageController');

const router = express.Router();

router.post('/send', auth, controller.sendMessage);
router.get('/conversations', auth, controller.getConversations);
router.get('/conversation/:userId', auth, controller.getConversationWithUser);
router.patch('/read/:conversationId', auth, controller.markConversationRead);
router.get('/unread-count', auth, controller.getUnreadCount);

module.exports = router;
