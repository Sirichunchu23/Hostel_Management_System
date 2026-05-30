const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateProfile, createWarden, toggleUserStatus } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.get('/', authorize('admin'), getUsers);
router.put('/profile', upload.single('avatar'), updateProfile);
router.post('/warden', authorize('admin'), createWarden);
router.get('/:id', authorize('admin'), getUser);
router.put('/:id/toggle', authorize('admin'), toggleUserStatus);

module.exports = router;
