const { body, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Auth validators
exports.validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters long'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  body('course')
    .notEmpty()
    .withMessage('Course is required'),
  body('mobileNumber')
    .matches(/^[0-9]{10}$/)
    .withMessage('Mobile number must be 10 digits'),
  handleValidationErrors
];

exports.validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

exports.validateEmail = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  handleValidationErrors
];

exports.validatePassword = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  handleValidationErrors
];

exports.validateProfile = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters long'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('mobileNumber')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Mobile number must be 10 digits'),
  handleValidationErrors
];

// Video validators
exports.validateVideo = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required'),
  body('tags')
    .notEmpty()
    .withMessage('At least one tag is required'),
  body('difficulty')
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level'),
  handleValidationErrors
];

exports.validateVideoUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level'),
  handleValidationErrors
];

// Comment validators
exports.validateComment = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  handleValidationErrors
];

// Category validators
exports.validateCategory = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category name must be between 2 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  handleValidationErrors
];

// Playlist validators
exports.validatePlaylist = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Playlist name must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  handleValidationErrors
];

// Quiz validators
exports.validateQuiz = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Quiz title must be between 3 and 100 characters'),
  body('questions')
    .isArray({ min: 1 })
    .withMessage('Quiz must have at least one question'),
  body('questions.*.question')
    .notEmpty()
    .withMessage('Question text is required'),
  body('questions.*.options')
    .isArray({ min: 2, max: 4 })
    .withMessage('Each question must have 2-4 options'),
  body('questions.*.correctAnswer')
    .isInt({ min: 0, max: 3 })
    .withMessage('Correct answer index must be between 0 and 3'),
  body('passingScore')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Passing score must be between 0 and 100'),
  handleValidationErrors
];

exports.validateQuizSubmission = [
  body('answers')
    .isArray()
    .withMessage('Answers must be an array'),
  body('timeSpent')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Time spent must be a positive number'),
  handleValidationErrors
];

// Payment validators
exports.validatePayment = [
  body('planId')
    .isIn(['basic', 'premium', 'annual'])
    .withMessage('Invalid plan selected'),
  handleValidationErrors
];

// Notification settings validators
exports.validateNotificationSettings = [
  body('email')
    .optional()
    .isBoolean()
    .withMessage('Email notification setting must be a boolean'),
  body('push')
    .optional()
    .isBoolean()
    .withMessage('Push notification setting must be a boolean'),
  body('videoComments')
    .optional()
    .isBoolean()
    .withMessage('Video comments notification setting must be a boolean'),
  body('commentReplies')
    .optional()
    .isBoolean()
    .withMessage('Comment replies notification setting must be a boolean'),
  handleValidationErrors
];

// Admin validators
exports.validateUserUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Name must be at least 3 characters long'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('role')
    .optional()
    .isIn(['student', 'admin'])
    .withMessage('Invalid role'),
  body('isPremium')
    .optional()
    .isBoolean()
    .withMessage('isPremium must be a boolean'),
  handleValidationErrors
];

exports.validateSystemSettings = [
  body('siteName')
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Site name must be between 3 and 50 characters'),
  body('emailEnabled')
    .optional()
    .isBoolean()
    .withMessage('emailEnabled must be a boolean'),
  body('registrationEnabled')
    .optional()
    .isBoolean()
    .withMessage('registrationEnabled must be a boolean'),
  body('maintenanceMode')
    .optional()
    .isBoolean()
    .withMessage('maintenanceMode must be a boolean'),
  body('maxVideoSize')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Max video size must be between 1 and 1000 MB'),
  handleValidationErrors
];
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Category validation rules
exports.validateCategory = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot be more than 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Invalid color format'),
  validate
];

// Export validate function for reuse
exports.validate = validate;