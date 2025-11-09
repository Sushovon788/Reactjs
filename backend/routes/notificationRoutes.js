const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  getNotificationSettings,
  updateNotificationSettings,
  sendBulkNotification
} = require('../controllers/notificationController');
const { protect, admin } = require('../middleware/auth');
const { validateNotificationSettings } = require('../middleware/validators');

// All routes require authentication
router.use(protect);

// User notification routes
router.get('/', getNotifications);
router.patch('/:id/read', markAsRead);
router.patch('/read-all', markAllAsRead);
router.delete('/:id', deleteNotification);
router.delete('/', clearAllNotifications);

// Notification settings
router.get('/settings', getNotificationSettings);
router.put('/settings', validateNotificationSettings, updateNotificationSettings);

// Admin only - bulk notifications
router.post('/bulk', admin, sendBulkNotification);

module.exports = router;