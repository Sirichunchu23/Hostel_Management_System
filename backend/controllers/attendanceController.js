const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

exports.getAttendance = async (req, res, next) => {
  try {
    const { studentId, month, year, date, page = 1, limit = 31 } = req.query;
    const query = {};
    if (studentId) query.student = studentId;
    if (date) query.date = new Date(date);
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    }
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) query.student = student._id;
    }

    const records = await Attendance.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments(query);
    const presentCount = await Attendance.countDocuments({ ...query, status: 'present' });
    const absentCount = await Attendance.countDocuments({ ...query, status: 'absent' });

    res.json({ success: true, records, total, presentCount, absentCount });
  } catch (err) { next(err); }
};

exports.markAttendance = async (req, res, next) => {
  try {
    const { studentId, date, status, remarks, inTime, outTime } = req.body;
    const record = await Attendance.findOneAndUpdate(
      { student: studentId, date: new Date(date) },
      { status, remarks, inTime, outTime, markedBy: req.user._id },
      { upsert: true, new: true, runValidators: true }
    ).populate({ path: 'student', populate: { path: 'user', select: 'name' } });

    res.status(201).json({ success: true, record });
  } catch (err) { next(err); }
};

exports.markBulkAttendance = async (req, res, next) => {
  try {
    const { date, records } = req.body; // records: [{ studentId, status }]
    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, date: new Date(date) },
        update: { status: r.status, markedBy: req.user._id, remarks: r.remarks },
        upsert: true
      }
    }));
    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `Attendance marked for ${records.length} students` });
  } catch (err) { next(err); }
};

exports.getMonthlyReport = async (req, res, next) => {
  try {
    const { month, year } = req.params;
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const stats = await Attendance.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $group: {
        _id: '$student',
        totalDays: { $sum: 1 },
        presentDays: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absentDays: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        lateDays: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
      }},
      { $lookup: { from: 'students', localField: '_id', foreignField: '_id', as: 'student' } },
      { $unwind: '$student' },
      { $lookup: { from: 'users', localField: 'student.user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: {
        student: { name: '$user.name', email: '$user.email', studentId: '$student.studentId' },
        totalDays: 1, presentDays: 1, absentDays: 1, lateDays: 1,
        percentage: { $multiply: [{ $divide: ['$presentDays', '$totalDays'] }, 100] }
      }}
    ]);

    res.json({ success: true, month, year, stats });
  } catch (err) { next(err); }
};
