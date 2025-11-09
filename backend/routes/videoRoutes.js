const express = require('express');
const router = express.Router();
const {
  uploadVideo,
  getVideos,
  getVideo,
  toggleLike,
  toggleDislike,
  updateProgress,
  getRelatedVideos,
  deleteVideo
} = require('../controllers/videoController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// DEBUG: Check which functions are undefined
console.log('uploadVideo:', typeof uploadVideo);
console.log('getVideos:', typeof getVideos);
console.log('getVideo:', typeof getVideo);
console.log('toggleLike:', typeof toggleLike);
console.log('toggleDislike:', typeof toggleDislike);
console.log('updateProgress:', typeof updateProgress);
console.log('getRelatedVideos:', typeof getRelatedVideos);
console.log('deleteVideo:', typeof deleteVideo);

// Rest of your routes...
module.exports = router;