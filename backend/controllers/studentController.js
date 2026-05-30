const Student = require('../models/Student');
const User = require('../models/User');
const Allocation = require('../models/Allocation');

// @desc    Get all students
// @route   GET /api/students
// @access  Admin, Warden
exports.getStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, status, department } = req.query;
    const query = {};
    if (status) query.status = status;
    if (department) query.department = department;

    let students = await Student.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    if (search) {
      students = students.filter(s =>
        s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(search.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = await Student.countDocuments(query);
    res.json({ success: true, count: students.length, total, pages: Math.ceil(total / limit), students });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Admin, Warden, Student (own)
exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', '-password');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    // Students can only view their own profile
    if (req.user.role === 'student') {
      const myStudent = await Student.findOne({ user: req.user._id });
      if (!myStudent || myStudent._id.toString() !== req.params.id) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const allocation = await Allocation.findOne({ student: student._id, status: 'active' }).populate('room');
    res.json({ success: true, student, allocation });
  } catch (err) {
    next(err);
  }
};

// @desc    Get my student profile
// @route   GET /api/students/me
// @access  Student
exports.getMyProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', '-password');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const allocation = await Allocation.findOne({ student: student._id, status: 'active' }).populate('room');
    res.json({ success: true, student, allocation });
  } catch (err) {
    next(err);
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Admin, Student (own)
exports.updateStudent = async (req, res, next) => {
  try {
    let student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const { name, phone, course, year, department, address, parentName, parentPhone, bloodGroup } = req.body;

    // Update user info if provided
    if (name || phone) {
      await User.findByIdAndUpdate(student.user, { name, phone });
    }

    student = await Student.findByIdAndUpdate(req.params.id,
      { course, year, department, address, parentName, parentPhone, bloodGroup },
      { new: true, runValidators: true }
    ).populate('user', '-password');

    res.json({ success: true, student });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Admin
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    await Student.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(student.user, { isActive: false });

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Create student by admin
// @route   POST /api/students
// @access  Admin
exports.createStudent = async (req, res, next) => {
  try {
    const { name, email, password, phone, course, year, department, gender, dateOfBirth,
      rollNumber, parentName, parentPhone, hostelBlock, bloodGroup } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already exists' });

    const user = await User.create({ name, email, password: password || 'hostel@123', phone, role: 'student' });
    const student = await Student.create({
      user: user._id, course, year, department, gender, dateOfBirth,
      rollNumber, parentName, parentPhone, hostelBlock, bloodGroup
    });

    res.status(201).json({ success: true, student: await student.populate('user', '-password') });
  } catch (err) {
    next(err);
  }
};
