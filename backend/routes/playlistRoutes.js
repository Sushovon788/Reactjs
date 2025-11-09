const express = require('express');
const router = express.Router();
const {
  createPlaylist,
  getUserPlaylists,
  getPlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  updatePlaylist,
  deletePlaylist,
  getPublicPlaylists,
  sharePlaylist
} = require('../controllers/playlistController');
const { protect } = require('../middleware/auth');
const { validatePlaylist } = require('../middleware/validators');

// Public routes
router.get('/public', getPublicPlaylists);
router.get('/:id', getPlaylist);

// Protected routes
router.use(protect); // All routes below this will require authentication

router.post('/', validatePlaylist, createPlaylist);
router.get('/user/:userId?', getUserPlaylists);
router.put('/:id', validatePlaylist, updatePlaylist);
router.delete('/:id', deletePlaylist);

// Playlist video management
router.post('/:playlistId/videos/:videoId', addVideoToPlaylist);
router.delete('/:playlistId/videos/:videoId', removeVideoFromPlaylist);

// Share playlist
router.post('/:id/share', sharePlaylist);

module.exports = router;