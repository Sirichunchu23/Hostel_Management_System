const express = require('express');
const router = express.Router();
const Allocation = require('../models/Allocation');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', authorize('admin', 'warden'), async (req, res, next) => {
  try {
    const { status, studentId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (studentId) query.student = studentId;
    const allocations = await Allocation.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('room').populate('allocatedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, allocations });
  } catch(err) { next(err); }
});

module.exports = router;
