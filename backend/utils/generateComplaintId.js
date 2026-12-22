const Complaint = require('../models/Complaint');

/**
 * Generates a readable unique complaint identifier, e.g., CP-2026-0001
 */
const generateComplaintId = async () => {
  const year = new Date().getFullYear();
  const prefix = `CP-${year}-`;

  const lastComplaint = await Complaint.findOne({
    complaintId: { $regex: `^${prefix}` },
  })
    .sort({ complaintId: -1 })
    .select('complaintId')
    .lean();

  let nextNumber = 1;
  if (lastComplaint && lastComplaint.complaintId) {
    const parts = lastComplaint.complaintId.split('-');
    const lastSeq = parseInt(parts[2], 10);
    if (!Number.isNaN(lastSeq)) {
      nextNumber = lastSeq + 1;
    }
  }

  return `${prefix}${String(nextNumber).padStart(4, '0')}`;
};

module.exports = generateComplaintId;
