const validator = require('validator');
const mongoose = require('mongoose');

/**
 * Email validation
 */
exports.isValidEmail = (email) => {
  if (!email) return false;
  return validator.isEmail(email);
};

/**
 * Password strength validation
 */
exports.isStrongPassword = (password) => {
  if (!password || password.length < 6) return false;
  
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return hasUpperCase && hasLowerCase && hasNumbers;
};

/**
 * Mobile number validation (Indian format)
 */
exports.isValidMobileNumber = (number) => {
  if (!number) return false;
  // Remove country code if present
  const cleanNumber = number.replace(/^\+91/, '').replace(/^91/, '').replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleanNumber);
};

/**
 * MongoDB ObjectId validation
 */
exports.isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * URL validation
 */
exports.isValidUrl = (url) => {
  if (!url) return false;
  return validator.isURL(url, {
    protocols: ['http', 'https'],
    require_protocol: true
  });
};

/**
 * YouTube URL validation
 */
exports.isValidYouTubeUrl = (url) => {
  if (!url) return false;
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]+$/;
  return youtubeRegex.test(url);
};

/**
 * Username validation
 */
exports.isValidUsername = (username) => {
  if (!username || username.length < 3 || username.length > 30) return false;
  // Allow alphanumeric, underscore, and hyphen
  return /^[a-zA-Z0-9_-]+$/.test(username);
};

/**
 * Name validation
 */
exports.isValidName = (name) => {
  if (!name || name.length < 2 || name.length > 50) return false;
  // Allow letters, spaces, hyphens, and apostrophes
  return /^[a-zA-Z\s'-]+$/.test(name);
};

/**
 * Course name validation
 */
exports.isValidCourse = (course) => {
  const validCourses = [
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Business Administration',
    'Medicine',
    'Law',
    'Arts',
    'Commerce',
    'Science',
    'Other'
  ];
  return validCourses.includes(course);
};

/**
 * File type validation
 */
exports.isValidFileType = (filename, allowedTypes) => {
  if (!filename) return false;
  const ext = filename.split('.').pop().toLowerCase();
  return allowedTypes.includes(ext);
};

/**
 * Video file validation
 */
exports.isValidVideoFile = (filename) => {
  const allowedVideoTypes = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'];
  return exports.isValidFileType(filename, allowedVideoTypes);
};

/**
 * Image file validation
 */
exports.isValidImageFile = (filename) => {
  const allowedImageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
  return exports.isValidFileType(filename, allowedImageTypes);
};

/**
 * Document file validation
 */
exports.isValidDocumentFile = (filename) => {
  const allowedDocTypes = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt'];
  return exports.isValidFileType(filename, allowedDocTypes);
};

/**
 * File size validation (in bytes)
 */
exports.isValidFileSize = (sizeInBytes, maxSizeInMB) => {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxSizeInBytes;
};

/**
 * Date validation
 */
exports.isValidDate = (date) => {
  if (!date) return false;
  const parsedDate = new Date(date);
  return !isNaN(parsedDate.getTime());
};

/**
 * Future date validation
 */
exports.isFutureDate = (date) => {
  if (!exports.isValidDate(date)) return false;
  return new Date(date) > new Date();
};

/**
 * Past date validation
 */
exports.isPastDate = (date) => {
  if (!exports.isValidDate(date)) return false;
  return new Date(date) < new Date();
};

/**
 * Age validation (minimum age)
 */
exports.isValidAge = (birthDate, minAge = 13) => {
  if (!exports.isValidDate(birthDate)) return false;
  
  const today = new Date();
  const birth = new Date(birthDate);
  const age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    return age - 1 >= minAge;
  }
  
  return age >= minAge;
};

/**
 * Credit card validation (basic)
 */
exports.isValidCreditCard = (cardNumber) => {
  if (!cardNumber) return false;
  // Remove spaces and hyphens
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  return validator.isCreditCard(cleaned);
};

/**
 * Pincode validation (Indian format)
 */
exports.isValidPincode = (pincode) => {
  if (!pincode) return false;
  return /^[1-9][0-9]{5}$/.test(pincode);
};

/**
 * Difficulty level validation
 */
exports.isValidDifficulty = (difficulty) => {
  const validLevels = ['beginner', 'intermediate', 'advanced'];
  return validLevels.includes(difficulty);
};

/**
 * Rating validation
 */
exports.isValidRating = (rating) => {
  return rating >= 1 && rating <= 5 && Number.isInteger(rating);
};

/**
 * Quiz answer validation
 */
exports.isValidQuizAnswer = (answer, totalOptions) => {
  return Number.isInteger(answer) && answer >= 0 && answer < totalOptions;
};

/**
 * Percentage validation
 */
exports.isValidPercentage = (value) => {
  return typeof value === 'number' && value >= 0 && value <= 100;
};

/**
 * Subscription plan validation
 */
exports.isValidSubscriptionPlan = (plan) => {
  const validPlans = ['basic', 'premium', 'annual'];
  return validPlans.includes(plan);
};

/**
 * Payment method validation
 */
exports.isValidPaymentMethod = (method) => {
  const validMethods = ['card', 'upi', 'netbanking', 'wallet', 'razorpay', 'stripe'];
  return validMethods.includes(method);
};

/**
 * Language code validation
 */
exports.isValidLanguageCode = (code) => {
  const validCodes = ['en', 'hi', 'es', 'fr', 'de', 'zh', 'ja', 'ko', 'ar'];
  return validCodes.includes(code);
};

/**
 * Timezone validation
 */
exports.isValidTimezone = (timezone) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * IP address validation
 */
exports.isValidIP = (ip) => {
  if (!ip) return false;
  return validator.isIP(ip);
};

/**
 * MAC address validation
 */
exports.isValidMACAddress = (mac) => {
  if (!mac) return false;
  return validator.isMACAddress(mac);
};

/**
 * Hex color validation
 */
exports.isValidHexColor = (color) => {
  if (!color) return false;
  return validator.isHexColor(color);
};

/**
 * JSON validation
 */
exports.isValidJSON = (str) => {
  try {
    JSON.parse(str);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Array validation
 */
exports.isValidArray = (arr, minLength = 0, maxLength = Infinity) => {
  return Array.isArray(arr) && arr.length >= minLength && arr.length <= maxLength;
};

/**
 * Tags validation
 */
exports.isValidTags = (tags) => {
  if (!exports.isValidArray(tags, 1, 10)) return false;
  
  return tags.every(tag => {
    return typeof tag === 'string' && 
           tag.length >= 2 && 
           tag.length <= 30 &&
           /^[a-zA-Z0-9-]+$/.test(tag);
  });
};

/**
 * Search query validation
 */
exports.isValidSearchQuery = (query) => {
  if (!query || typeof query !== 'string') return false;
  
  // Remove special characters that could be used for injection
  const cleaned = query.trim();
  if (cleaned.length < 1 || cleaned.length > 100) return false;
  
  // Check for SQL injection patterns
  const sqlInjectionPattern = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE)\b)/gi;
  if (sqlInjectionPattern.test(cleaned)) return false;
  
  // Check for NoSQL injection patterns
  const noSqlInjectionPattern = /[${}]/;
  if (noSqlInjectionPattern.test(cleaned)) return false;
  
  return true;
};

/**
 * Sanitize input string
 */
exports.sanitizeInput = (input) => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
};

/**
 * Validate pagination parameters
 */
exports.isValidPagination = (page, limit) => {
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  return pageNum > 0 && 
         limitNum > 0 && 
         limitNum <= 100; // Max 100 items per page
};

/**
 * Validate sort parameters
 */
exports.isValidSort = (sortField, sortOrder) => {
  const validSortFields = [
    'createdAt', 
    'updatedAt', 
    'title', 
    'views', 
    'likes', 
    'name', 
    'email',
    'price',
    'rating'
  ];
  
  const validSortOrders = ['asc', 'desc', '1', '-1'];
  
  return validSortFields.includes(sortField) && 
         validSortOrders.includes(sortOrder.toString());
};

/**
 * Validate video duration (in seconds)
 */
exports.isValidVideoDuration = (duration) => {
  return typeof duration === 'number' && 
         duration > 0 && 
         duration <= 14400; // Max 4 hours
};

/**
 * Validate comment text
 */
exports.isValidComment = (text) => {
  if (!text || typeof text !== 'string') return false;
  
  const cleaned = text.trim();
  if (cleaned.length < 1 || cleaned.length > 1000) return false;
  
  // Check for spam patterns
  const spamPatterns = [
    /viagra/gi,
    /casino/gi,
    /click here/gi,
    /free money/gi,
    /earn \$\d+/gi
  ];
  
  for (const pattern of spamPatterns) {
    if (pattern.test(cleaned)) return false;
  }
  
  return true;
};

/**
 * Validate quiz question
 */
exports.isValidQuizQuestion = (question) => {
  if (!question || typeof question !== 'object') return false;
  
  const { text, options, correctAnswer, explanation } = question;
  
  // Validate question text
  if (!text || text.length < 10 || text.length > 500) return false;
  
  // Validate options
  if (!exports.isValidArray(options, 2, 6)) return false;
  if (!options.every(opt => typeof opt === 'string' && opt.length > 0 && opt.length <= 200)) {
    return false;
  }
  
  // Validate correct answer index
  if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= options.length) {
    return false;
  }
  
  // Validate explanation (optional)
  if (explanation && (typeof explanation !== 'string' || explanation.length > 500)) {
    return false;
  }
  
  return true;
};

/**
 * Validate notification preferences
 */
exports.isValidNotificationPreferences = (prefs) => {
  if (!prefs || typeof prefs !== 'object') return false;
  
  const validKeys = [
    'email',
    'push',
    'sms',
    'videoComments',
    'commentReplies',
    'videoLikes',
    'newFollowers',
    'systemUpdates'
  ];
  
  for (const key in prefs) {
    if (!validKeys.includes(key)) return false;
    if (typeof prefs[key] !== 'boolean') return false;
  }
  
  return true;
};
// ... existing validators

exports.validateProfile = [
  body('name').optional().trim().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  handleValidationErrors
];
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validatePassword = [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  handleValidationErrors
];

/**
 * Validate resource URL
 */
exports.isValidResourceUrl = (url, type) => {
  if (!exports.isValidUrl(url)) return false;
  
  const resourcePatterns = {
    pdf: /\.pdf$/i,
    doc: /\.(doc|docx)$/i,
    ppt: /\.(ppt|pptx)$/i,
    excel: /\.(xls|xlsx)$/i,
    video: /\.(mp4|webm|ogg|mov)$/i,
    image: /\.(jpg|jpeg|png|gif|webp)$/i
  };
  
  if (type && resourcePatterns[type]) {
    return resourcePatterns[type].test(url);
  }
  
  return true;
};

/**
 * Validate batch operation
 */
exports.isValidBatchOperation = (ids, operation) => {
  if (!exports.isValidArray(ids, 1, 100)) return false;
  
  if (!ids.every(id => exports.isValidObjectId(id))) return false;
  
  const validOperations = ['delete', 'publish', 'unpublish', 'archive', 'restore'];
  if (!validOperations.includes(operation)) return false;
  
  return true;
};

/**
 * Validate analytics date range
 */
exports.isValidDateRange = (startDate, endDate) => {
  if (!exports.isValidDate(startDate) || !exports.isValidDate(endDate)) {
    return false;
  }
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  const now = new Date();
  
  // End date should be after start date
  if (end < start) return false;
  
  // Date range should not exceed 1 year
  const oneYear = 365 * 24 * 60 * 60 * 1000;
  if (end - start > oneYear) return false;
  
  // End date should not be in the future
  if (end > now) return false;
  
  return true;
};

/**
 * Validate report reason
 */
exports.isValidReportReason = (reason) => {
  const validReasons = [
    'spam',
    'inappropriate',
    'violence',
    'harassment',
    'false_information',
    'copyright',
    'other'
  ];
  
  return validReasons.includes(reason);
};

/**
 * Export all validators as a single object for convenience
 */
exports.validators = {
  email: exports.isValidEmail,
  password: exports.isStrongPassword,
  mobile: exports.isValidMobileNumber,
  objectId: exports.isValidObjectId,
  url: exports.isValidUrl,
  youtubeUrl: exports.isValidYouTubeUrl,
  username: exports.isValidUsername,
  name: exports.isValidName,
  course: exports.isValidCourse,
  videoFile: exports.isValidVideoFile,
  imageFile: exports.isValidImageFile,
  documentFile: exports.isValidDocumentFile,
  fileSize: exports.isValidFileSize,
  date: exports.isValidDate,
  futureDate: exports.isFutureDate,
  pastDate: exports.isPastDate,
  age: exports.isValidAge,
  creditCard: exports.isValidCreditCard,
  pincode: exports.isValidPincode,
  difficulty: exports.isValidDifficulty,
  rating: exports.isValidRating,
  quizAnswer: exports.isValidQuizAnswer,
  percentage: exports.isValidPercentage,
  subscriptionPlan: exports.isValidSubscriptionPlan,
  paymentMethod: exports.isValidPaymentMethod,
  languageCode: exports.isValidLanguageCode,
  timezone: exports.isValidTimezone,
  ip: exports.isValidIP,
  macAddress: exports.isValidMACAddress,
  hexColor: exports.isValidHexColor,
  json: exports.isValidJSON,
  array: exports.isValidArray,
  tags: exports.isValidTags,
  searchQuery: exports.isValidSearchQuery,
  pagination: exports.isValidPagination,
  sort: exports.isValidSort,
  videoDuration: exports.isValidVideoDuration,
  comment: exports.isValidComment,
  quizQuestion: exports.isValidQuizQuestion,
  notificationPreferences: exports.isValidNotificationPreferences,
  resourceUrl: exports.isValidResourceUrl,
  batchOperation: exports.isValidBatchOperation,
  dateRange: exports.isValidDateRange,
  reportReason: exports.isValidReportReason
};

module.exports = exports;