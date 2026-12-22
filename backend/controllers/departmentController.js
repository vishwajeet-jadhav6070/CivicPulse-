const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get departments (public/citizen sees active; admin can see all)
// @route   GET /api/departments
// @access  Public / Private
const getDepartments = asyncHandler(async (req, res) => {
  const showAll = req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const filter = showAll ? {} : { isActive: true };

  const departments = await Department.find(filter).sort({ name: 1 });

  res.status(200).json({
    success: true,
    data: departments,
  });
});

// @desc    Create a department
// @route   POST /api/departments
// @access  Private/Admin
const createDepartment = asyncHandler(async (req, res) => {
  const { name, description, contactEmail, isActive } = req.body;

  const existing = await Department.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
  if (existing) {
    throw new ApiError(409, 'A department with this name already exists.');
  }

  const department = await Department.create({
    name,
    description: description || '',
    contactEmail,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    data: department,
  });
});

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Private/Admin
const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const { name, description, contactEmail, isActive } = req.body;
  if (name !== undefined) department.name = name;
  if (description !== undefined) department.description = description;
  if (contactEmail !== undefined) department.contactEmail = contactEmail;
  if (isActive !== undefined) department.isActive = Boolean(isActive);

  await department.save();

  res.status(200).json({
    success: true,
    message: 'Department updated successfully.',
    data: department,
  });
});

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const assignedCount = await Complaint.countDocuments({ assignedDepartment: department._id });
  if (assignedCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete department while ${assignedCount} complaint(s) are assigned to it. Deactivate it instead.`
    );
  }

  await Department.deleteOne({ _id: department._id });

  res.status(200).json({
    success: true,
    message: 'Department deleted successfully.',
  });
});

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
