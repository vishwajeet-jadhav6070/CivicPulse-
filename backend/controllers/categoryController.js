const Category = require('../models/Category');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get issue categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const showAll = req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const filter = showAll ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });

  res.status(200).json({
    success: true,
    data: categories,
  });
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, isActive } = req.body;

  const existing = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
  if (existing) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const category = await Category.create({
    name,
    description: description || '',
    icon: icon || 'AlertCircle',
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: category,
  });
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const { name, description, icon, isActive } = req.body;
  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: category,
  });
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  await Category.deleteOne({ _id: category._id });

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
