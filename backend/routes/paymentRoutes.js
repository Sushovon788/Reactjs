const express = require('express');
const router = express.Router();
const {
  getPlans,
  createOrder,
  verifyPayment,
  getMySubscription,
  getPaymentHistory,
  cancelSubscription,
  getAllSubscriptions
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/plans', getPlans);

// Protected routes
router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/subscription', protect, getMySubscription);
router.get('/history', protect, getPaymentHistory);
router.put('/subscription/cancel', protect, cancelSubscription);

// Admin routes
router.get('/admin/subscriptions', protect, getAllSubscriptions);

module.exports = router;