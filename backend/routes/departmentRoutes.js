const express = require('express');
const { body } = require('express-validator');
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getDepartments);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Department name must be 2 to 100 characters.'),
    body('contactEmail').trim().isEmail().normalizeEmail().withMessage('Please provide a valid contact email.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Description cannot exceed 400 characters.'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean.'),
  ],
  validateRequest,
  createDepartment
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department name must be 2 to 100 characters.'),
    body('contactEmail').optional().trim().isEmail().normalizeEmail().withMessage('Please provide a valid contact email.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Description cannot exceed 400 characters.'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean.'),
  ],
  validateRequest,
  updateDepartment
);

router.delete('/:id', protect, authorize('admin'), deleteDepartment);

module.exports = router;
