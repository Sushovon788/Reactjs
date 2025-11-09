const express = require('express');
const router = express.Router();
const {
  addComment,
  getVideoComments,
  updateComment,
  deleteComment,
  toggleCommentLike,
  reportComment,
  togglePinComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { validateComment } = require('../middleware/validators');
const rateLimiter = require('../middleware/rateLimiter');

// Get comments for a video (public)
router.get('/video/:videoId', getVideoComments);

// Protected routes
router.use(protect);

// Comment CRUD
router.post('/video/:videoId', rateLimiter.commentLimiter, validateComment, addComment);
router.put('/:id', validateComment, updateComment);
router.delete('/:id', deleteComment);

// Comment interactions
router.post('/:id/like', toggleCommentLike);
router.post('/:id/report', reportComment);
router.post('/:id/pin', togglePinComment);

module.exports = router;