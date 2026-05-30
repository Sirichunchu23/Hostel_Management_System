const express = require('express');
const router = express.Router();
const { getNotifications, createNotification, markAsRead, markAllAsRead, deleteNotification } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getNotifications);
router.post('/', authorize('admin', 'warden'), createNotification);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.delete('/:id', authorize('admin'), deleteNotification);

module.exports = router;
