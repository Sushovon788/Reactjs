const User = require('../models/User');
const Video = require('../models/Video');
const Category = require('../models/Category');
const Payment = require('../models/Payment');
const Comment = require('../models/Comment');
const Quiz = require('../models/Quiz');

// Dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    // Get counts
    const [
      totalUsers,
      totalVideos,
      totalCategories,
      totalRevenue,
      newUsersToday,
      newVideosToday,
      activeUsers,
      premiumUsers
    ] = await Promise.all([
      User.countDocuments(),
      Video.countDocuments(),
      Category.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      User.countDocuments({ createdAt: { $gte: today } }),
      Video.countDocuments({ createdAt: { $gte: today } }),
      User.countDocuments({ 
        lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }),
      User.countDocuments({ isPremium: true })
    ]);

    // Get monthly data for charts
    const monthlyData = await getMonthlyData();
    const categoryDistribution = await getCategoryDistribution();
    const topVideos = await getTopVideos();
    const recentActivities = await getRecentActivities();

    res.json({
      success: true,
      data: {
        totalUsers,
        totalVideos,
        totalCategories,
        totalRevenue: totalRevenue[0]?.total || 0,
        newUsersToday,
        newVideosToday,
        activeUsers,
        premiumUsers,
        monthlyData,
        categoryDistribution,
        topVideos,
        recentActivities
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all users with filters
exports.getUsers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      role, 
      status,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) query.role = role;
    if (status === 'active') query.isBlocked = false;
    if (status === 'blocked') query.isBlocked = true;
    if (status === 'premium') query.isPremium = true;

    const users = await User.find(query)
      .select('-password')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Prevent updating sensitive fields
    delete updates.password;
    delete updates._id;

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Block/Unblock user
exports.toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked, reason } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isBlocked = isBlocked;
    if (isBlocked) {
      user.blockReason = reason;
      user.blockedAt = new Date();
    } else {
      user.blockReason = undefined;
      user.blockedAt = undefined;
    }

    await user.save();

    res.json({
      success: true,
      message: `User ${isBlocked ? 'blocked' : 'unblocked'} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete user's content
    await Promise.all([
      Video.deleteMany({ uploadedBy: id }),
      Comment.deleteMany({ user: id }),
      Quiz.deleteMany({ createdBy: id })
    ]);

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User and associated content deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all videos with filters
exports.getVideos = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      status,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (category) query.category = category;
    if (status === 'published') query.isPublished = true;
    if (status === 'unpublished') query.isPublished = false;
    if (status === 'premium') query.isPremium = true;

    const videos = await Video.find(query)
      .populate('uploadedBy', 'name email')
      .populate('category', 'name')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Video.countDocuments(query);

    res.json({
      success: true,
      data: videos,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Toggle video publish status
exports.toggleVideoPublish = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    const video = await Video.findByIdAndUpdate(
      id,
      { isPublished },
      { new: true }
    );

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    res.json({
      success: true,
      message: `Video ${isPublished ? 'published' : 'unpublished'} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete video
exports.deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findById(id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Delete associated content
    await Promise.all([
      Comment.deleteMany({ video: id }),
      Quiz.deleteMany({ video: id })
    ]);

    // Delete from cloudinary
    // await cloudinary.uploader.destroy(video.videoPublicId);
    // await cloudinary.uploader.destroy(video.thumbnailPublicId);

    await video.deleteOne();

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get revenue analytics
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { status: 'completed' };
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const revenue = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      success: true,
      data: {
        dailyRevenue: revenue,
        totalRevenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper functions
async function getMonthlyData() {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyUsers = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const monthlyVideos = await Video.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  return { users: monthlyUsers, videos: monthlyVideos };
}

async function getCategoryDistribution() {
  return await Video.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' },
    { $project: { name: '$category.name', count: 1 } }
  ]);
}

async function getTopVideos() {
  return await Video.find()
    .sort('-views')
    .limit(10)
    .populate('uploadedBy', 'name')
    .select('title views likes uploadedBy');
}

async function getRecentActivities() {
  const activities = [];
  
  // Recent users
  const recentUsers = await User.find()
    .sort('-createdAt')
    .limit(5)
    .select('name email createdAt');
  
  recentUsers.forEach(user => {
    activities.push({
      type: 'user_joined',
      user: user.name,
      timestamp: user.createdAt,
      details: `${user.name} joined the platform`
    });
  });

  // Recent videos
  const recentVideos = await Video.find()
    .sort('-createdAt')
    .limit(5)
    .populate('uploadedBy', 'name')
    .select('title uploadedBy createdAt');
  
  recentVideos.forEach(video => {
    activities.push({
      type: 'video_uploaded',
      user: video.uploadedBy.name,
      timestamp: video.createdAt,
      details: `${video.uploadedBy.name} uploaded "${video.title}"`
    });
  });

  // Sort by timestamp
  activities.sort((a, b) => b.timestamp - a.timestamp);
  
  return activities.slice(0, 10);
}

// System settings
exports.getSystemSettings = async (req, res) => {
  try {
    // Get system settings from database or config
    const settings = {
      siteName: 'StudyBuzz',
      siteUrl: process.env.FRONTEND_URL,
      emailEnabled: true,
      registrationEnabled: true,
      maintenanceMode: false,
      maxVideoSize: 500, // MB
      allowedVideoFormats: ['mp4', 'webm', 'ogg'],
      defaultUserRole: 'student'
    };

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update system settings
exports.updateSystemSettings = async (req, res) => {
  try {
    const settings = req.body;
    
    // Update settings in database
    // await SystemSettings.findOneAndUpdate({}, settings, { upsert: true });

    res.json({
      success: true,
      message: 'System settings updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};