const Student = require('../models/Student');
const Room = require('../models/Room');
const Fee = require('../models/Fee');
const Complaint = require('../models/Complaint');
const Attendance = require('../models/Attendance');
const Allocation = require('../models/Allocation');

exports.getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalStudents, activeStudents,
      totalRooms, availableRooms, occupiedRooms,
      pendingComplaints, resolvedComplaints,
      pendingFees
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'active' }),
      Room.countDocuments(),
      Room.countDocuments({ status: 'available' }),
      Room.countDocuments({ status: 'occupied' }),
      Complaint.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: 'resolved' }),
      Fee.countDocuments({ status: 'pending' }),
    ]);

    // Monthly fee collection (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const feeStats = await Fee.aggregate([
      { $match: { status: 'paid', paidDate: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { month: { $month: '$paidDate' }, year: { $year: '$paidDate' } },
        total: { $sum: '$amount' }, count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Complaint by category
    const complaintByCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Room occupancy by block
    const roomByBlock = await Room.aggregate([
      { $group: {
        _id: '$block',
        totalCapacity: { $sum: '$capacity' },
        occupied: { $sum: '$occupiedCount' }
      }}
    ]);

    // Today's attendance
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const todayPresent = await Attendance.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: 'present' });
    const todayAbsent = await Attendance.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: 'absent' });

    res.json({
      success: true,
      stats: {
        totalStudents, activeStudents, totalRooms, availableRooms, occupiedRooms,
        pendingComplaints, resolvedComplaints, pendingFees,
        todayPresent, todayAbsent
      },
      charts: { feeStats, complaintByCategory, roomByBlock }
    });
  } catch (err) { next(err); }
};

exports.getStudentDashboard = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email phone avatar');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const [allocation, pendingFees, recentComplaints, recentAttendance] = await Promise.all([
      Allocation.findOne({ student: student._id, status: 'active' }).populate('room'),
      Fee.find({ student: student._id, status: { $in: ['pending', 'overdue'] } }).sort({ dueDate: 1 }).limit(3),
      Complaint.find({ student: student._id }).sort({ createdAt: -1 }).limit(5),
      Attendance.find({ student: student._id }).sort({ date: -1 }).limit(30)
    ]);

    const presentCount = recentAttendance.filter(a => a.status === 'present').length;
    const attendancePercent = recentAttendance.length > 0
      ? Math.round((presentCount / recentAttendance.length) * 100) : 0;

    res.json({
      success: true, student, allocation, pendingFees, recentComplaints,
      attendance: { records: recentAttendance, percentage: attendancePercent }
    });
  } catch (err) { next(err); }
};

exports.getWardenDashboard = async (req, res, next) => {
  try {
    const [totalRooms, availableRooms, pendingComplaints, activeAllocations] = await Promise.all([
      Room.countDocuments(),
      Room.countDocuments({ status: 'available' }),
      Complaint.countDocuments({ status: 'pending' }),
      Allocation.countDocuments({ status: 'active' })
    ]);

    const recentComplaints = await Complaint.find({ status: 'pending' })
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 }).limit(5);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const todayPresent = await Attendance.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: 'present' });

    res.json({
      success: true,
      stats: { totalRooms, availableRooms, pendingComplaints, activeAllocations, todayPresent },
      recentComplaints
    });
  } catch (err) { next(err); }
};
