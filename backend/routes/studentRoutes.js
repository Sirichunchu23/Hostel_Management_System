const express = require('express');
const router = express.Router();
const { getStudents, getStudent, getMyProfile, updateStudent, deleteStudent, createStudent } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', authorize('student'), getMyProfile);
router.get('/', authorize('admin', 'warden'), getStudents);
router.post('/', authorize('admin'), createStudent);
router.get('/:id', getStudent);
router.put('/:id', updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);

module.exports = router;
