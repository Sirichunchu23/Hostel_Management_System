const express = require('express');
const router = express.Router();
const { getRooms, getRoom, createRoom, updateRoom, deleteRoom, allocateRoom, vacateRoom } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getRooms);
router.post('/', authorize('admin'), createRoom);
router.post('/allocate', authorize('admin', 'warden'), allocateRoom);
router.put('/allocations/:id/vacate', authorize('admin', 'warden'), vacateRoom);
router.get('/:id', getRoom);
router.put('/:id', authorize('admin', 'warden'), updateRoom);
router.delete('/:id', authorize('admin'), deleteRoom);

module.exports = router;
