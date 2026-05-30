const express = require('express');
const router = express.Router();
const { getFees, getFee, createFee, updateFee, markAsPaid, generateBulkFees } = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getFees);
router.post('/', authorize('admin'), createFee);
router.post('/bulk', authorize('admin'), generateBulkFees);
router.get('/:id', getFee);
router.put('/:id', authorize('admin'), updateFee);
router.put('/:id/pay', authorize('admin', 'warden'), markAsPaid);

module.exports = router;
