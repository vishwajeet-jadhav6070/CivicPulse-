const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  assignComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadComplaintImage } = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { COMPLAINT_STATUSES, COMPLAINT_PRIORITIES } = require('../config/constants');

const router = express.Router();

// All complaint endpoints require authentication
router.use(protect);

// Citizen own complaints (defined BEFORE /:id so 'my' isn't treated as an id)
router.get('/my', getMyComplaints);

// Admin list all complaints
router.get('/', authorize('admin'), getAllComplaints);

// Submit new complaint (supports multipart/form-data with optional image)
router.post(
  '/',
  uploadComplaintImage,
  [
    body('title')
      .trim()
      .isLength({ min: 5, max: 120 })
      .withMessage('Title must be between 5 and 120 characters.'),
    body('description')
      .trim()
      .isLength({ min: 15, max: 2000 })
      .withMessage('Description must be between 15 and 2000 characters.'),
    body('category').trim().notEmpty().withMessage('Please select an issue category.'),
    body('address')
      .trim()
      .isLength({ min: 5, max: 300 })
      .withMessage('Address/location must be between 5 and 300 characters.'),
    body('priority')
      .optional({ values: 'falsy' })
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`),
    body('latitude')
      .optional({ values: 'falsy' })
      .isFloat({ min: -90, max: 90 })
      .withMessage('Latitude must be between -90 and 90.'),
    body('longitude')
      .optional({ values: 'falsy' })
      .isFloat({ min: -180, max: 180 })
      .withMessage('Longitude must be between -180 and 180.'),
  ],
  validateRequest,
  createComplaint
);

// Single complaint details (owner or admin)
router.get('/:id', getComplaintById);

// Update complaint details (owner when permitted, or admin)
router.put(
  '/:id',
  uploadComplaintImage,
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 120 })
      .withMessage('Title must be between 5 and 120 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 15, max: 2000 })
      .withMessage('Description must be between 15 and 2000 characters.'),
    body('category').optional().trim().notEmpty().withMessage('Category cannot be empty.'),
    body('address')
      .optional()
      .trim()
      .isLength({ min: 5, max: 300 })
      .withMessage('Address must be between 5 and 300 characters.'),
    body('priority')
      .optional({ values: 'falsy' })
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`),
  ],
  validateRequest,
  updateComplaint
);

// Delete/withdraw complaint (owner when permitted, or admin)
router.delete('/:id', deleteComplaint);

// Admin: update status
router.patch(
  '/:id/status',
  authorize('admin'),
  [
    body('status')
      .notEmpty()
      .isIn(COMPLAINT_STATUSES)
      .withMessage(`Status must be one of: ${COMPLAINT_STATUSES.join(', ')}.`),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Status description cannot exceed 500 characters.'),
    body('rejectionReason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Rejection reason cannot exceed 500 characters.'),
    body('priority')
      .optional({ values: 'falsy' })
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`),
  ],
  validateRequest,
  updateComplaintStatus
);

// Admin: assign to department/staff
router.patch(
  '/:id/assign',
  authorize('admin'),
  [
    body('departmentId')
      .notEmpty()
      .isMongoId()
      .withMessage('Please select a valid department.'),
    body('assignedTo')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Assigned staff name cannot exceed 100 characters.'),
    body('note')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Note cannot exceed 500 characters.'),
    body('priority')
      .optional({ values: 'falsy' })
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`),
  ],
  validateRequest,
  assignComplaint
);

module.exports = router;
