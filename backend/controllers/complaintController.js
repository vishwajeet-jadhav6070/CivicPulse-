const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const generateComplaintId = require('../utils/generateComplaintId');
const { removeUploadedFile } = require('../utils/fileUtils');
const { createNotification } = require('../services/notificationService');
const { COMPLAINT_STATUSES } = require('../config/constants');

const EDITABLE_BY_CITIZEN_STATUSES = ['Submitted', 'Under Review'];

const findComplaintByIdentifier = async (identifier) => {
  const query = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { complaintId: identifier.toUpperCase() }] }
    : { complaintId: identifier.toUpperCase() };

  return Complaint.findOne(query)
    .populate('citizen', 'name email phone address role')
    .populate('assignedDepartment', 'name contactEmail description')
    .populate('statusHistory.updatedBy', 'name role email');
};

const parseLocation = (body) => {
  const lat = body.latitude !== undefined && body.latitude !== '' ? parseFloat(body.latitude) : null;
  const lng = body.longitude !== undefined && body.longitude !== '' ? parseFloat(body.longitude) : null;

  if (
    lat !== null &&
    lng !== null &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  ) {
    return {
      type: 'Point',
      coordinates: [lng, lat],
    };
  }
  return undefined;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Citizen / Admin)
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, address, priority } = req.body;
  const complaintId = await generateComplaintId();

  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
  const location = parseLocation(req.body);

  const complaintData = {
    complaintId,
    title,
    description,
    category,
    address,
    image: imagePath,
    citizen: req.user._id,
    priority: priority || 'Medium',
    status: 'Submitted',
    statusHistory: [
      {
        status: 'Submitted',
        updatedBy: req.user._id,
        description: 'Complaint submitted by citizen.',
        timestamp: new Date(),
      },
    ],
  };

  if (location) {
    complaintData.location = location;
  }

  const complaint = await Complaint.create(complaintData);

  await createNotification({
    recipient: req.user._id,
    complaint: complaint._id,
    title: 'Complaint Submitted',
    message: `Your complaint ${complaint.complaintId} ("${complaint.title}") has been submitted and is awaiting review.`,
  });

  const populated = await Complaint.findById(complaint._id)
    .populate('citizen', 'name email phone')
    .populate('assignedDepartment', 'name contactEmail')
    .populate('statusHistory.updatedBy', 'name role');

  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully.',
    data: populated,
  });
});

// @desc    Get logged-in citizen's complaints
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const filter = { citizen: req.user._id };

  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }
  if (req.query.category && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.search) {
    const safeSearch = escapeRegex(req.query.search.trim());
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { complaintId: { $regex: safeSearch, $options: 'i' } },
      { address: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const sortOrder = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('assignedDepartment', 'name contactEmail')
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: complaints,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

// @desc    Get all complaints with filtering, sorting & pagination (Admin only)
// @route   GET /api/complaints
// @access  Private/Admin
const getAllComplaints = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }
  if (req.query.category && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.priority && req.query.priority !== 'all') {
    filter.priority = req.query.priority;
  }
  if (req.query.department && req.query.department !== 'all') {
    if (req.query.department === 'unassigned') {
      filter.assignedDepartment = null;
    } else if (mongoose.Types.ObjectId.isValid(req.query.department)) {
      filter.assignedDepartment = req.query.department;
    }
  }
  if (req.query.startDate || req.query.endDate) {
    filter.createdAt = {};
    if (req.query.startDate) {
      filter.createdAt.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      const end = new Date(req.query.endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }
  if (req.query.search) {
    const safeSearch = escapeRegex(req.query.search.trim());
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { complaintId: { $regex: safeSearch, $options: 'i' } },
      { address: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    updated: { updatedAt: -1 },
    priority: { priority: 1, createdAt: -1 },
    status: { status: 1, createdAt: -1 },
  };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('citizen', 'name email phone')
      .populate('assignedDepartment', 'name contactEmail')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: complaints,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private (Owner or Admin)
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await findComplaintByIdentifier(req.params.id);

  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const isOwner = complaint.citizen._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this complaint.');
  }

  res.status(200).json({
    success: true,
    data: complaint,
  });
});

// @desc    Update complaint details
// @route   PUT /api/complaints/:id
// @access  Private (Owner when permitted, or Admin)
const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await findComplaintByIdentifier(req.params.id);

  if (!complaint) {
    if (req.file) removeUploadedFile(req.file.filename);
    throw new ApiError(404, 'Complaint not found.');
  }

  const isOwner = complaint.citizen._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    if (req.file) removeUploadedFile(req.file.filename);
    throw new ApiError(403, 'You are not authorized to update this complaint.');
  }

  if (!isAdmin && !EDITABLE_BY_CITIZEN_STATUSES.includes(complaint.status)) {
    if (req.file) removeUploadedFile(req.file.filename);
    throw new ApiError(
      400,
      `Complaints in "${complaint.status}" status can no longer be edited.`
    );
  }

  const { title, description, category, address, priority } = req.body;
  if (title !== undefined) complaint.title = title;
  if (description !== undefined) complaint.description = description;
  if (category !== undefined) complaint.category = category;
  if (address !== undefined) complaint.address = address;
  if (priority !== undefined) complaint.priority = priority;

  const location = parseLocation(req.body);
  if (location) {
    complaint.location = location;
  }

  if (req.file) {
    if (complaint.image) {
      removeUploadedFile(complaint.image);
    }
    complaint.image = `/uploads/${req.file.filename}`;
  }

  await complaint.save();

  const updated = await findComplaintByIdentifier(complaint._id.toString());

  res.status(200).json({
    success: true,
    message: 'Complaint updated successfully.',
    data: updated,
  });
});

// @desc    Delete / withdraw a complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Owner when permitted, or Admin)
const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await findComplaintByIdentifier(req.params.id);

  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const isOwner = complaint.citizen._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this complaint.');
  }

  if (!isAdmin && !EDITABLE_BY_CITIZEN_STATUSES.includes(complaint.status)) {
    throw new ApiError(
      400,
      `Complaints in "${complaint.status}" status cannot be withdrawn.`
    );
  }

  if (complaint.image) {
    removeUploadedFile(complaint.image);
  }

  await Notification.deleteMany({ complaint: complaint._id });
  await Complaint.deleteOne({ _id: complaint._id });

  res.status(200).json({
    success: true,
    message: isAdmin ? 'Complaint deleted successfully.' : 'Complaint withdrawn successfully.',
  });
});

// @desc    Update complaint status (Admin only)
// @route   PATCH /api/complaints/:id/status
// @access  Private/Admin
const updateComplaintStatus = asyncHandler(async (req, res) => {
  const { status, description, rejectionReason, priority } = req.body;

  if (!COMPLAINT_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Allowed values: ${COMPLAINT_STATUSES.join(', ')}.`);
  }

  const complaint = await findComplaintByIdentifier(req.params.id);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const note = (description || rejectionReason || '').trim();
  if (status === 'Rejected' && !note) {
    throw new ApiError(400, 'A reason is required when rejecting a complaint.');
  }

  complaint.status = status;
  if (priority) {
    complaint.priority = priority;
  }
  if (status === 'Rejected') {
    complaint.rejectionReason = note;
  } else if (complaint.rejectionReason && status !== 'Rejected') {
    complaint.rejectionReason = '';
  }

  complaint.statusHistory.push({
    status,
    updatedBy: req.user._id,
    description: note || `Status changed to ${status}.`,
    timestamp: new Date(),
  });

  await complaint.save();

  await createNotification({
    recipient: complaint.citizen._id,
    complaint: complaint._id,
    title: `Complaint ${status}`,
    message: note
      ? `Complaint ${complaint.complaintId} is now "${status}". Update: ${note}`
      : `Your complaint ${complaint.complaintId} ("${complaint.title}") has been updated to "${status}".`,
  });

  const updated = await findComplaintByIdentifier(complaint._id.toString());

  res.status(200).json({
    success: true,
    message: `Complaint status updated to ${status}.`,
    data: updated,
  });
});

// @desc    Assign complaint to a department and/or staff member (Admin only)
// @route   PATCH /api/complaints/:id/assign
// @access  Private/Admin
const assignComplaint = asyncHandler(async (req, res) => {
  const { departmentId, assignedTo, note, priority } = req.body;

  const complaint = await findComplaintByIdentifier(req.params.id);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const department = await Department.findById(departmentId);
  if (!department) {
    throw new ApiError(404, 'Selected department not found.');
  }

  complaint.assignedDepartment = department._id;
  if (assignedTo !== undefined) {
    complaint.assignedTo = assignedTo.trim();
  }
  if (priority) {
    complaint.priority = priority;
  }

  const shouldMoveToAssigned = ['Submitted', 'Under Review'].includes(complaint.status);
  if (shouldMoveToAssigned) {
    complaint.status = 'Assigned';
  }

  const assignmentDetail = assignedTo
    ? `Assigned to ${department.name} (Staff: ${assignedTo.trim()}).`
    : `Assigned to ${department.name}.`;

  complaint.statusHistory.push({
    status: complaint.status,
    updatedBy: req.user._id,
    description: note ? `${assignmentDetail} ${note.trim()}` : assignmentDetail,
    timestamp: new Date(),
  });

  await complaint.save();

  await createNotification({
    recipient: complaint.citizen._id,
    complaint: complaint._id,
    title: 'Department Assigned',
    message: `Complaint ${complaint.complaintId} has been assigned to ${department.name}${
      assignedTo ? ` (${assignedTo.trim()})` : ''
    }.`,
  });

  const updated = await findComplaintByIdentifier(complaint._id.toString());

  res.status(200).json({
    success: true,
    message: `Complaint assigned to ${department.name}.`,
    data: updated,
  });
});

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  assignComplaint,
};
