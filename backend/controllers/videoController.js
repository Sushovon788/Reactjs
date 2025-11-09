const Video = require('../models/Video');
const asyncHandler = require('express-async-handler');

// @desc    Upload video
// @route   POST /api/videos/upload
// @access  Private
exports.uploadVideo = asyncHandler(async (req, res) => {
  try {
    const { title, description, subject, semester } = req.body;

    if (!req.files || !req.files.video) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a video file'
      });
    }

    const videoPath = req.files.video[0].path;
    const thumbnailPath = req.files.thumbnail ? req.files.thumbnail[0].path : null;

    const video = await Video.create({
      title,
      description,
      subject,
      semester,
      videoUrl: videoPath,
      thumbnail: thumbnailPath,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: video
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get all videos
// @route   GET /api/videos
// @access  Public
exports.getVideos = asyncHandler(async (req, res) => {
  try {
    const { subject, semester, search } = req.query;

    let query = {};

    if (subject) {
      query.subject = subject;
    }

    if (semester) {
      query.semester = semester;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const videos = await Video.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Public
exports.getVideo = asyncHandler(async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('uploadedBy', 'name email');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Increment views
    video.views += 1;
    await video.save();

    res.status(200).json({
      success: true,
      data: video
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Toggle like on video
// @route   POST /api/videos/:id/like
// @access  Private
exports.toggleLike = asyncHandler(async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const likeIndex = video.likes.indexOf(req.user._id);

    if (likeIndex > -1) {
      // Remove like
      video.likes.splice(likeIndex, 1);
    } else {
      // Add like and remove dislike if exists
      video.likes.push(req.user._id);
      const dislikeIndex = video.dislikes.indexOf(req.user._id);
      if (dislikeIndex > -1) {
        video.dislikes.splice(dislikeIndex, 1);
      }
    }

    await video.save();

    res.status(200).json({
      success: true,
      data: video
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Toggle dislike on video
// @route   POST /api/videos/:id/dislike
// @access  Private
exports.toggleDislike = asyncHandler(async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const dislikeIndex = video.dislikes.indexOf(req.user._id);

    if (dislikeIndex > -1) {
      // Remove dislike
      video.dislikes.splice(dislikeIndex, 1);
    } else {
      // Add dislike and remove like if exists
      video.dislikes.push(req.user._id);
      const likeIndex = video.likes.indexOf(req.user._id);
      if (likeIndex > -1) {
        video.likes.splice(likeIndex, 1);
      }
    }

    await video.save();

    res.status(200).json({
      success: true,
      data: video
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Update video progress
// @route   POST /api/videos/:id/progress
// @access  Private
exports.updateProgress = asyncHandler(async (req, res) => {
  try {
    const { progress, completed } = req.body;

    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // You might want to store this in a separate Progress model
    // For now, just return success
    res.status(200).json({
      success: true,
      message: 'Progress updated',
      data: { progress, completed }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get related videos
// @route   GET /api/videos/:id/related
// @access  Public
exports.getRelatedVideos = asyncHandler(async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const relatedVideos = await Video.find({
      _id: { $ne: video._id },
      $or: [
        { subject: video.subject },
        { semester: video.semester }
      ]
    })
      .limit(5)
      .sort({ views: -1 });

    res.status(200).json({
      success: true,
      count: relatedVideos.length,
      data: relatedVideos
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private
exports.deleteVideo = asyncHandler(async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check if user is the owner or admin
    if (video.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this video'
      });
    }

    await video.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});