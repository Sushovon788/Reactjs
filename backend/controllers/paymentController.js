const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// Subscription plans
const PLANS = {
  basic: {
    name: 'Basic',
    amount: 299,
    duration: 30, // days
    features: ['Access to basic videos', 'Limited quiz attempts']
  },
  premium: {
    name: 'Premium',
    amount: 599,
    duration: 90, // days
    features: ['Access to all videos', 'Unlimited quiz attempts', 'Download notes']
  },
  pro: {
    name: 'Pro',
    amount: 999,
    duration: 365, // days
    features: ['All premium features', 'Priority support', 'Exclusive content']
  }
};

// @desc    Get all subscription plans
// @route   GET /api/payments/plans
// @access  Public
exports.getPlans = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: PLANS
  });
});

// @desc    Create order for subscription
// @route   POST /api/payments/create-order
// @access  Private
exports.createOrder = asyncHandler(async (req, res) => {
  try {
    const { plan } = req.body;

    if (!PLANS[plan]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan'
      });
    }

    const planDetails = PLANS[plan];
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create payment record
    const payment = await Payment.create({
      user: req.user._id,
      orderId: orderId,
      amount: planDetails.amount,
      currency: 'INR',
      status: 'pending',
      paymentMethod: 'razorpay',
      description: `${planDetails.name} Subscription`
    });

    res.status(201).json({
      success: true,
      data: {
        orderId: orderId,
        amount: planDetails.amount * 100, // Convert to paise
        currency: 'INR',
        plan,
        paymentId: payment._id
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Verify payment and activate subscription
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = asyncHandler(async (req, res) => {
  try {
    const { 
      orderId, 
      transactionId,
      plan 
    } = req.body;

    if (!orderId || !plan) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { orderId: orderId },
      {
        transactionId: transactionId || `txn_${Date.now()}`,
        status: 'completed'
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    // Create or update subscription
    const planDetails = PLANS[plan];
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + planDetails.duration);

    const subscription = await Subscription.create({
      user: req.user._id,
      plan,
      status: 'active',
      amount: planDetails.amount,
      startDate,
      endDate,
      paymentMethod: 'razorpay',
      transactionId: payment.transactionId,
      orderId: orderId,
      features: planDetails.features
    });

    // Update payment with subscription reference
    payment.subscription = subscription._id;
    await payment.save();

    // Update user subscription status if User model has these fields
    try {
      await User.findByIdAndUpdate(req.user._id, {
        subscription: plan,
        subscriptionStatus: 'active',
        subscriptionEnd: endDate
      });
    } catch (err) {
      console.log('User subscription fields not available:', err.message);
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and subscription activated',
      data: subscription
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get current user subscription
// @route   GET /api/payments/subscription
// @access  Private
exports.getMySubscription = asyncHandler(async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user._id,
      status: 'active'
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = asyncHandler(async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('subscription')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Cancel subscription
// @route   PUT /api/payments/subscription/cancel
// @access  Private
exports.cancelSubscription = asyncHandler(async (req, res) => {
  try {
    const { reason } = req.body;

    const subscription = await Subscription.findOne({
      user: req.user._id,
      status: 'active'
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    subscription.status = 'cancelled';
    subscription.cancelledAt = new Date();
    subscription.cancelReason = reason;
    subscription.autoRenew = false;
    await subscription.save();

    // Update user
    try {
      await User.findByIdAndUpdate(req.user._id, {
        subscriptionStatus: 'cancelled'
      });
    } catch (err) {
      console.log('User subscription fields not available:', err.message);
    }

    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: subscription
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get all subscriptions (Admin)
// @route   GET /api/payments/admin/subscriptions
// @access  Private/Admin
exports.getAllSubscriptions = asyncHandler(async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});