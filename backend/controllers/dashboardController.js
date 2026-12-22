const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { COMPLAINT_STATUSES } = require('../config/constants');

const buildLastSixMonths = () => {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    months.push({ key, label, count: 0, resolved: 0 });
  }
  return months;
};

// @desc    Citizen dashboard statistics & recent complaints
// @route   GET /api/dashboard/citizen
// @access  Private
const getCitizenDashboard = asyncHandler(async (req, res) => {
  const citizenId = req.user._id;

  const [statusAgg, recentComplaints] = await Promise.all([
    Complaint.aggregate([
      { $match: { citizen: citizenId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Complaint.find({ citizen: citizenId })
      .populate('assignedDepartment', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const counts = {};
  COMPLAINT_STATUSES.forEach((s) => {
    counts[s] = 0;
  });

  let total = 0;
  statusAgg.forEach((item) => {
    counts[item._id] = item.count;
    total += item.count;
  });

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        pending: (counts.Submitted || 0) + (counts['Under Review'] || 0),
        assigned: counts.Assigned || 0,
        inProgress: counts['In Progress'] || 0,
        resolved: counts.Resolved || 0,
        rejected: counts.Rejected || 0,
      },
      statusBreakdown: counts,
      recentComplaints,
    },
  });
});

// @desc    Admin dashboard analytics, charts & recent activity
// @route   GET /api/dashboard/admin
// @access  Private/Admin
const getAdminDashboard = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    statusAgg,
    categoryAgg,
    monthlyAgg,
    priorityAgg,
    totalCitizens,
    totalDepartments,
    recentComplaints,
    activityDocs,
  ] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
    ]),
    Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    User.countDocuments({ role: 'citizen' }),
    Department.countDocuments({ isActive: true }),
    Complaint.find()
      .populate('citizen', 'name email')
      .populate('assignedDepartment', 'name')
      .sort({ createdAt: -1 })
      .limit(6),
    Complaint.aggregate([
      { $unwind: '$statusHistory' },
      { $sort: { 'statusHistory.timestamp': -1 } },
      { $limit: 12 },
      {
        $lookup: {
          from: 'users',
          localField: 'statusHistory.updatedBy',
          foreignField: '_id',
          as: 'actor',
        },
      },
      {
        $project: {
          complaintObjectId: '$_id',
          complaintId: 1,
          title: 1,
          category: 1,
          status: '$statusHistory.status',
          description: '$statusHistory.description',
          timestamp: '$statusHistory.timestamp',
          updatedByName: { $ifNull: [{ $arrayElemAt: ['$actor.name', 0] }, 'System'] },
          updatedByRole: { $ifNull: [{ $arrayElemAt: ['$actor.role', 0] }, 'system'] },
        },
      },
    ]),
  ]);

  const statusMap = {};
  COMPLAINT_STATUSES.forEach((s) => {
    statusMap[s] = 0;
  });

  let total = 0;
  statusAgg.forEach((item) => {
    statusMap[item._id] = item.count;
    total += item.count;
  });

  const monthlySeries = buildLastSixMonths();
  const monthIndex = new Map(monthlySeries.map((m) => [m.key, m]));
  monthlyAgg.forEach((row) => {
    const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
    const bucket = monthIndex.get(key);
    if (bucket) {
      bucket.count += row.count;
      if (row._id.status === 'Resolved') {
        bucket.resolved += row.count;
      }
    }
  });

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        submitted: statusMap.Submitted || 0,
        underReview: statusMap['Under Review'] || 0,
        assigned: statusMap.Assigned || 0,
        inProgress: statusMap['In Progress'] || 0,
        resolved: statusMap.Resolved || 0,
        rejected: statusMap.Rejected || 0,
        totalCitizens,
        totalDepartments,
        resolutionRate: total > 0 ? Math.round(((statusMap.Resolved || 0) / total) * 100) : 0,
      },
      charts: {
        byStatus: COMPLAINT_STATUSES.map((status) => ({
          name: status,
          value: statusMap[status] || 0,
        })),
        byCategory: categoryAgg.map((item) => ({
          name: item._id,
          count: item.count,
        })),
        byPriority: priorityAgg.map((item) => ({
          name: item._id,
          count: item.count,
        })),
        monthlyTrend: monthlySeries.map((m) => ({
          month: m.label,
          reported: m.count,
          resolved: m.resolved,
        })),
      },
      recentComplaints,
      recentActivity: activityDocs,
    },
  });
});

// @desc    Get full complaint activity logs (Admin only)
// @route   GET /api/dashboard/admin/activity
// @access  Private/Admin
const getActivityLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 40, 1), 100);

  const logs = await Complaint.aggregate([
    { $unwind: '$statusHistory' },
    { $sort: { 'statusHistory.timestamp': -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: 'statusHistory.updatedBy',
        foreignField: '_id',
        as: 'actor',
      },
    },
    {
      $project: {
        complaintObjectId: '$_id',
        complaintId: 1,
        title: 1,
        category: 1,
        status: '$statusHistory.status',
        description: '$statusHistory.description',
        timestamp: '$statusHistory.timestamp',
        updatedByName: { $ifNull: [{ $arrayElemAt: ['$actor.name', 0] }, 'System'] },
        updatedByRole: { $ifNull: [{ $arrayElemAt: ['$actor.role', 0] }, 'system'] },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: logs,
  });
});

module.exports = { getCitizenDashboard, getAdminDashboard, getActivityLogs };
