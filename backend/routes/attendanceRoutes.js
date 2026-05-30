const express = require('express');
const router = express.Router();
const { getAttendance, markAttendance, markBulkAttendance, getMonthlyReport } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getAttendance);
router.post('/', authorize('admin', 'warden'), markAttendance);
router.post('/bulk', authorize('admin', 'warden'), markBulkAttendance);
router.get('/report/:month/:year', authorize('admin', 'warden'), getMonthlyReport);

module.exports = router;
