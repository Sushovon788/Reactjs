const Notification = require('../models/Notification');
const User = require('../models/User');

// Get user notifications
exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    const query = { recipient: userId };
    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .populate('sender', 'name avatar')
      .populate('relatedVideo', 'title thumbnailUrl')
      .populate('relatedComment', 'text')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });

    res.json({
      success: true,
      data: notifications,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      unreadCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      _id: id,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Clear all notifications
exports.clearAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.deleteMany({ recipient: userId });

    res.json({
      success: true,
      message: 'All notifications cleared'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create notification (internal use)
exports.createNotification = async (data) => {
  try {
    const notification = await Notification.create(data);
    
    // Emit socket event for real-time notification
    const io = global.io;
    if (io) {
      io.to(`user-${data.recipient}`).emit('newNotification', notification);
    }

    // Send push notification if enabled
    const user = await User.findById(data.recipient);
    if (user.notificationSettings?.push) {
      // Implement push notification logic here
    }

    // Send email notification if enabled
    if (user.notificationSettings?.email) {
      // Implement email notification logic here
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

// Get notification settings
exports.getNotificationSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select('notificationSettings');
    
    res.json({
      success: true,
      data: user.notificationSettings || {
        email: true,
        push: true,
        videoComments: true,
        commentReplies: true,
        videoLikes: true,
        newFollowers: true,
        systemUpdates: true
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update notification settings
exports.updateNotificationSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const settings = req.body;

    await User.findByIdAndUpdate(userId, {
      notificationSettings: settings
    });

    res.json({
      success: true,
      message: 'Notification settings updated'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Send bulk notifications (Admin only)
exports.sendBulkNotification = async (req, res) => {
  try {
    const { title, message, type, targetUsers } = req.body;

    // Determine recipients
    let recipients = [];
    if (targetUsers === 'all') {
      const users = await User.find({}).select('_id');
      recipients = users.map(u => u._id);
    } else if (Array.isArray(targetUsers)) {
      recipients = targetUsers;
    }

    // Create notifications for all recipients
    const notifications = recipients.map(userId => ({
      recipient: userId,
      type: type || 'system',
      title,
      message,
      sender: req.user.id
    }));

    await Notification.insertMany(notifications);

    // Emit socket events
    const io = req.app.get('io');
    io.emit('systemNotification', { title, message });

    res.json({
      success: true,
      message: `Notification sent to ${recipients.length} users`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};