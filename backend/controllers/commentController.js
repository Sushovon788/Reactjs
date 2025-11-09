const Comment = require('../models/Comment');
const Video = require('../models/Video');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Add comment to video
exports.addComment = async (req, res) => {
  try {
    const { videoId } = req.params;
    const { text, parentComment } = req.body;
    const userId = req.user.id;

    // Check if video exists
    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Create comment
    const comment = await Comment.create({
      text,
      user: userId,
      video: videoId,
      parentComment
    });

    // Add comment to video
    video.comments.push(comment._id);
    await video.save();

    // If it's a reply, add to parent comment's replies
    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, {
        $push: { replies: comment._id }
      });

      // Notify parent comment author
      const parentCommentDoc = await Comment.findById(parentComment);
      if (parentCommentDoc.user.toString() !== userId) {
        await Notification.create({
          recipient: parentCommentDoc.user,
          sender: userId,
          type: 'comment_reply',
          message: `replied to your comment`,
          relatedVideo: videoId,
          relatedComment: comment._id
        });
      }
    }

    // Notify video owner
    if (video.uploadedBy.toString() !== userId && !parentComment) {
      await Notification.create({
        recipient: video.uploadedBy,
        sender: userId,
        type: 'video_comment',
        message: `commented on your video`,
        relatedVideo: videoId,
        relatedComment: comment._id
      });
    }

    // Populate user info before sending response
    await comment.populate('user', 'name avatar');

    // Emit socket event for real-time comments
    const io = req.app.get('io');
    io.to(`video-${videoId}`).emit('newComment', comment);

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get comments for video
exports.getVideoComments = async (req, res) => {
  try {
    const { videoId } = req.params;
    const { page = 1, limit = 20, sortBy = '-createdAt' } = req.query;

    const comments = await Comment.find({ 
      video: videoId,
      parentComment: null // Only get top-level comments
    })
      .populate('user', 'name avatar')
      .populate({
        path: 'replies',
        populate: {
          path: 'user',
          select: 'name avatar'
        }
      })
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Comment.countDocuments({ 
      video: videoId,
      parentComment: null
    });

    res.json({
      success: true,
      data: comments,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      totalComments: total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update comment
exports.updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check ownership
    if (comment.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments'
      });
    }

    comment.text = text;
    comment.isEdited = true;
    comment.editedAt = Date.now();
    await comment.save();

    await comment.populate('user', 'name avatar');

    res.json({
      success: true,
      data: comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete comment
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check ownership or admin
    if (comment.user.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this comment'
      });
    }

    // Remove comment from video
    await Video.findByIdAndUpdate(comment.video, {
      $pull: { comments: id }
    });

    // Remove from parent comment if it's a reply
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(comment.parentComment, {
        $pull: { replies: id }
      });
    }

    // Delete all replies recursively
    const deleteReplies = async (commentId) => {
      const comment = await Comment.findById(commentId);
      if (comment && comment.replies.length > 0) {
        for (const replyId of comment.replies) {
          await deleteReplies(replyId);
          await Comment.findByIdAndDelete(replyId);
        }
      }
    };

    await deleteReplies(id);
    await comment.deleteOne();

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Like/Unlike comment
exports.toggleCommentLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const isLiked = comment.likes.includes(userId);

    if (isLiked) {
      comment.likes = comment.likes.filter(
        like => like.toString() !== userId
      );
    } else {
      comment.likes.push(userId);
      
      // Notify comment author
      if (comment.user.toString() !== userId) {
        await Notification.create({
          recipient: comment.user,
          sender: userId,
          type: 'comment_like',
          message: 'liked your comment',
          relatedVideo: comment.video,
          relatedComment: id
        });
      }
    }

    await comment.save();

    res.json({
      success: true,
      likes: comment.likes.length,
      isLiked: !isLiked
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Report comment
exports.reportComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, description } = req.body;
    const userId = req.user.id;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if already reported by this user
    const alreadyReported = comment.reports.some(
      report => report.reportedBy.toString() === userId
    );

    if (alreadyReported) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this comment'
      });
    }

    comment.reports.push({
      reportedBy: userId,
      reason,
      description
    });

    // If comment has too many reports, flag it
    if (comment.reports.length >= 5) {
      comment.isFlagged = true;
    }

    await comment.save();

    res.json({
      success: true,
      message: 'Comment reported successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Pin/Unpin comment (Video owner only)
exports.togglePinComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(id).populate('video');

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is video owner
    if (comment.video.uploadedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only video owner can pin comments'
      });
    }

    comment.isPinned = !comment.isPinned;

    // If pinning, unpin other comments
    if (comment.isPinned) {
      await Comment.updateMany(
        { 
          video: comment.video._id,
          _id: { $ne: id }
        },
        { isPinned: false }
      );
    }

    await comment.save();

    res.json({
      success: true,
      message: comment.isPinned ? 'Comment pinned' : 'Comment unpinned',
      isPinned: comment.isPinned
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};