const express = require('express');
const auth = require('../middleware/authMiddleware');
const controller = require('../controllers/notificationController');

const router = express.Router();

router.get('/', auth, controller.getMyNotifications);
router.patch('/read-all', auth, controller.markAllRead);
router.get('/unread-count', auth, controller.getUnreadCount);
router.patch('/:id/read', auth, controller.markRead);
router.delete('/:id', auth, controller.deleteNotification);

module.exports = router;
