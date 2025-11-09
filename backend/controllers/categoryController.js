const Category = require('../models/Category');
const asyncHandler = require('express-async-handler');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
  const { parent, level, active } = req.query;
  
  let query = {};
  
  // Filter by parent
  if (parent !== undefined) {
    query.parent = parent === 'null' ? null : parent;
  }
  
  // Filter by level
  if (level !== undefined) {
    query.level = parseInt(level);
  }
  
  // Filter by active status
  if (active !== undefined) {
    query.isActive = active === 'true';
  }
  
  const categories = await Category.find(query)
    .populate('parent', 'name slug')
    .populate('subcategories')
    .sort({ order: 1, name: 1 });
  
  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
exports.getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
    .populate('parent', 'name slug')
    .populate('subcategories');
  
  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }
  
  // Increment view count
  category.viewCount += 1;
  await category.save();
  
  res.status(200).json({
    success: true,
    data: category
  });
});

// @desc    Create new category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, color, image, parent, level, order } = req.body;
  
  // Check if category already exists
  const categoryExists = await Category.findOne({ name });
  
  if (categoryExists) {
    return res.status(400).json({
      success: false,
      message: 'Category already exists'
    });
  }
  
  const category = await Category.create({
    name,
    description,
    icon,
    color,
    image,
    parent: parent || null,
    level: level || 0,
    order: order || 0
  });
  
  res.status(201).json({
    success: true,
    data: category
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = asyncHandler(async (req, res) => {
  let category = await Category.findById(req.params.id);
  
  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }
  
  category = await Category.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );
  
  res.status(200).json({
    success: true,
    data: category
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  
  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }
  
  // Check if category has subcategories
  const hasSubcategories = await Category.findOne({ parent: category._id });
  
  if (hasSubcategories) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete category with subcategories'
    });
  }
  
  await category.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Category deleted successfully'
  });
});

// @desc    Get popular categories
// @route   GET /api/categories/popular
// @access  Public
exports.getPopularCategories = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  
  const categories = await Category.find({ isActive: true })
    .sort({ viewCount: -1, videoCount: -1 })
    .limit(limit)
    .select('name slug icon color videoCount viewCount');
  
  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});