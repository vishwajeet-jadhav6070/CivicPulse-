const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get public platform statistics for landing page
// @route   GET /api/public/stats
// @access  Public
const getPublicStats = asyncHandler(async (_req, res) => {
  const [totalComplaints, resolvedComplaints, activeDepartments, registeredCitizens] =
    await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Resolved' }),
      Department.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'citizen' }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      totalComplaints,
      resolvedComplaints,
      activeDepartments,
      registeredCitizens,
      resolutionRate:
        totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0,
    },
  });
});

module.exports = { getPublicStats };
