const express = require('express');
const {
  getCitizenDashboard,
  getAdminDashboard,
  getActivityLogs,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/citizen', getCitizenDashboard);
router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/admin/activity', authorize('admin'), getActivityLogs);

module.exports = router;
