const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  updateUser,
  toggleUserBlock,
  deleteUser,
  getVideos,
  toggleVideoPublish,
  deleteVideo,
  getRevenueAnalytics,
  getSystemSettings,
  updateSystemSettings
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');
const { 
  validateUserUpdate,
  validateSystemSettings 
} = require('../middleware/validators');
const rateLimiter = require('../middleware/rateLimiter');

// All routes require admin authentication
router.use(protect, admin);

// Dashboard and analytics
router.get('/stats', getDashboardStats);
router.get('/revenue', getRevenueAnalytics);

// User management
router.get('/users', getUsers);
router.put('/users/:id', validateUserUpdate, updateUser);
router.patch('/users/:id/block', toggleUserBlock);
router.delete('/users/:id', deleteUser);

// Video management
router.get('/videos', getVideos);
router.patch('/videos/:id/publish', toggleVideoPublish);
router.delete('/videos/:id', deleteVideo);

// System settings
router.get('/settings', getSystemSettings);
router.put('/settings', validateSystemSettings, updateSystemSettings);

module.exports = router;