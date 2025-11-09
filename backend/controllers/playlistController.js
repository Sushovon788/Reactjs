const Playlist = require('../models/Playlist');
const Video = require('../models/Video');
const User = require('../models/User');
const mongoose = require('mongoose');

// Input validation helper
const validateInput = (fields, requiredFields) => {
  for (const field of requiredFields) {
    if (!fields[field]) {
      throw new Error(`${field} is required`);
    }
  }
};

// Create playlist
exports.createPlaylist = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { name, description, isPublic = true } = req.body;
    const userId = req.user.id;

    // Validate required fields
    validateInput({ name }, ['name']);

    // Sanitize input
    const sanitizedData = {
      name: name.trim(),
      description: description?.trim() || '',
      owner: userId,
      isPublic: Boolean(isPublic)
    };

    const playlist = await Playlist.create([sanitizedData], { session });

    // Add playlist to user's playlists
    await User.findByIdAndUpdate(
      userId,
      { $push: { playlists: playlist[0]._id } },
      { session, new: true }
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      data: playlist[0]
    });
  } catch (error) {
    await session.abortTransaction();
    
    res.status(error.message.includes('required') ? 400 : 500).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

// Get user's playlists
exports.getUserPlaylists = async (req, res) => {
  try {
    // Check authentication for accessing own playlists
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    } 

    const userId = req.params.userId || req.user.id;
    const { page = 1, limit = 20 } = req.query;
    
    // Validate userId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }
    
    const skip = (page - 1) * limit;
    
    const [playlists, total] = await Promise.all([
      Playlist.find({ owner: userId })
        .populate('videos', 'title thumbnailUrl duration')
        .populate('owner', 'name avatar')
        .sort('-createdAt')
        .limit(parseInt(limit))
        .skip(skip)
        .lean(),
      Playlist.countDocuments({ owner: userId })
    ]);

    res.json({
      success: true,
      data: playlists,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get single playlist
exports.getPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate playlist ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist ID'
      });
    }
    
    const playlist = await Playlist.findById(id)
      .populate({
        path: 'videos',
        populate: {
          path: 'uploadedBy',
          select: 'name avatar'
        }
      })
      .populate('owner', 'name avatar')
      .populate('collaborators', 'name avatar')
      .lean();

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check if playlist is private and user is not owner/collaborator
    const userId = req.user?.id;
    const isOwner = userId && playlist.owner._id.toString() === userId;
    const isCollaborator = userId && playlist.collaborators.some(
      c => c._id.toString() === userId
    );
    
    if (!playlist.isPublic && !isOwner && !isCollaborator) {
      return res.status(403).json({
        success: false,
        message: 'This playlist is private'
      });
    }

    res.json({
      success: true,
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Add video to playlist
exports.addVideoToPlaylist = async (req, res) => {
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { playlistId, videoId } = req.params;
    
    // Validate IDs
    if (!mongoose.Types.ObjectId.isValid(playlistId) || 
        !mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist or video ID'
      });
    }
    
    const [playlist, video] = await Promise.all([
      Playlist.findById(playlistId),
      Video.findById(videoId)
    ]);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check permission
    const isOwner = playlist.owner.toString() === req.user.id;
    const isCollaborator = playlist.collaborators.some(
      c => c.toString() === req.user.id
    );
    
    if (!isOwner && !isCollaborator) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to modify this playlist'
      });
    }

    // Check if video already in playlist
    if (playlist.videos.some(v => v.toString() === videoId)) {
      return res.status(400).json({
        success: false,
        message: 'Video already in playlist'
      });
    }

    // Add video and update timestamp
    playlist.videos.push(videoId);
    playlist.updatedAt = Date.now();
    await playlist.save();

    // Populate the updated playlist before sending
    await playlist.populate('videos', 'title thumbnailUrl duration');

    res.json({
      success: true,
      message: 'Video added to playlist',
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Remove video from playlist
exports.removeVideoFromPlaylist = async (req, res) => {
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { playlistId, videoId } = req.params;
    
    // Validate IDs
    if (!mongoose.Types.ObjectId.isValid(playlistId) || 
        !mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist or video ID'
      });
    }
    
    const playlist = await Playlist.findById(playlistId);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check permission
    const isOwner = playlist.owner.toString() === req.user.id;
    const isCollaborator = playlist.collaborators.some(
      c => c.toString() === req.user.id
    );
    
    if (!isOwner && !isCollaborator) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to modify this playlist'
      });
    }

    // Remove video
    const initialLength = playlist.videos.length;
    playlist.videos = playlist.videos.filter(v => v.toString() !== videoId);
    
    if (playlist.videos.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Video not found in playlist'
      });
    }
    
    playlist.updatedAt = Date.now();
    await playlist.save();

    res.json({
      success: true,
      message: 'Video removed from playlist',
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update playlist
exports.updatePlaylist = async (req, res) => {
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { id } = req.params;
    
    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist ID'
      });
    }
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check ownership
    if (playlist.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this playlist'
      });
    }

    // Define allowed fields for update
    const allowedUpdates = ['name', 'description', 'isPublic', 'thumbnailUrl'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key) && req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    });

    // Update fields
    Object.assign(playlist, updates);
    playlist.updatedAt = Date.now();
    
    await playlist.save();

    // Populate before sending response
    await playlist.populate('videos', 'title thumbnailUrl duration');
    await playlist.populate('owner', 'name avatar');

    res.json({
      success: true,
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete playlist
exports.deletePlaylist = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { id } = req.params;
    
    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist ID'
      });
    }
    
    const playlist = await Playlist.findById(id).session(session);
    
    if (!playlist) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check ownership
    if (playlist.owner.toString() !== req.user.id) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this playlist'
      });
    }

    // Delete playlist and remove from user's playlists
    await Promise.all([
      playlist.deleteOne({ session }),
      User.findByIdAndUpdate(
        req.user.id,
        { $pull: { playlists: id } },
        { session }
      )
    ]);

    await session.commitTransaction();

    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

// Get public playlists
exports.getPublicPlaylists = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      sortBy = 'createdAt',
      search = '' 
    } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    // Build search query
    const query = { isPublic: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Validate sort field
    const allowedSortFields = ['createdAt', 'updatedAt', 'name'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    
    const [playlists, total] = await Promise.all([
      Playlist.find(query)
        .populate('videos', 'title thumbnailUrl duration')
        .populate('owner', 'name avatar')
        .sort({ [sortField]: -1 })
        .limit(limitNum)
        .skip((pageNum - 1) * limitNum)
        .lean(),
      Playlist.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: playlists,
      pagination: {
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum,
        hasMore: pageNum * limitNum < total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Share playlist (add collaborator)
exports.sharePlaylist = async (req, res) => {
  try {
    // Check authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { id } = req.params;
    const { userId } = req.body;
    
    // Validate IDs
    if (!mongoose.Types.ObjectId.isValid(id) || 
        !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid playlist or user ID'
      });
    }
    
    // Check if user exists
    const userExists = await User.exists({ _id: userId });
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check ownership
    if (playlist.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the owner can share this playlist'
      });
    }

    // Check if trying to add owner as collaborator
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot add yourself as a collaborator'
      });
    }

    // Add collaborator if not already added
    const isAlreadyCollaborator = playlist.collaborators.some(
      c => c.toString() === userId
    );
    
    if (isAlreadyCollaborator) {
      return res.status(400).json({
        success: false,
        message: 'User is already a collaborator'
      });
    }
    
    playlist.collaborators.push(userId);
    await playlist.save();
    
    // Populate collaborators before sending response
    await playlist.populate('collaborators', 'name avatar');

    res.json({
      success: true,
      message: 'Playlist shared successfully',
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};