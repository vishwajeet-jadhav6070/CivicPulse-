const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getCategories);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2 to 60 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Description cannot exceed 300 characters.'),
    body('icon').optional().trim().isLength({ max: 40 }),
    body('isActive').optional().isBoolean(),
  ],
  validateRequest,
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2 to 60 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Description cannot exceed 300 characters.'),
    body('icon').optional().trim().isLength({ max: 40 }),
    body('isActive').optional().isBoolean(),
  ],
  validateRequest,
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
