const express = require('express');
const router = express.Router();
const { getComplaints, getComplaint, createComplaint, updateComplaint, addResponse, deleteComplaint } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getComplaints);
router.post('/', authorize('student'), createComplaint);
router.get('/:id', getComplaint);
router.put('/:id', authorize('admin', 'warden'), updateComplaint);
router.post('/:id/respond', authorize('admin', 'warden'), addResponse);
router.delete('/:id', authorize('admin'), deleteComplaint);

module.exports = router;
