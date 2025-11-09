const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  register = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  login = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  forgotPassword = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  resetPassword = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  getMe = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  updateProfile = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  updatePassword = (req, res) => res.status(501).json({ message: 'Not implemented' }),
  logout = (req, res) => res.status(501).json({ message: 'Not implemented' })
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload'); // Fixed: Remove destructuring

// Validation rules
const registerValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('course').notEmpty().withMessage('Course is required'),
  body('mobileNumber').matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits')
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Public routes
router.post('/register', upload.single('profileImage'), registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);

// Protected routes (require authentication)
router.get('/me', protect, getMe);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.put('/password', protect, updatePassword);
router.post('/logout', protect, logout);

module.exports = router;