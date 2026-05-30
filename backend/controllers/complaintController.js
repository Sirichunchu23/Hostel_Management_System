const Complaint = require('../models/Complaint');
const Student = require('../models/Student');
const Notification = require('../models/Notification');

exports.getComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) query.student = student._id;
    }

    const complaints = await Complaint.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('assignedTo', 'name email')
      .populate('responses.respondedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);
    res.json({ success: true, complaints, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email phone' } })
      .populate('assignedTo', 'name email')
      .populate('responses.respondedBy', 'name role');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, complaint });
  } catch (err) { next(err); }
};

exports.createComplaint = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const complaint = await Complaint.create({ ...req.body, student: student._id });
    res.status(201).json({ success: true, complaint });
  } catch (err) { next(err); }
};

exports.updateComplaint = async (req, res, next) => {
  try {
    const { status, assignedTo, priority } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, assignedTo, priority, ...(status === 'resolved' ? { resolvedAt: Date.now() } : {}) },
      { new: true }
    ).populate({ path: 'student', populate: { path: 'user', select: 'name email' } });

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, complaint });
  } catch (err) { next(err); }
};

exports.addResponse = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.responses.push({ respondedBy: req.user._id, message: req.body.message });
    if (req.body.status) {
      complaint.status = req.body.status;
      if (req.body.status === 'resolved') complaint.resolvedAt = Date.now();
    }
    await complaint.save();

    res.json({ success: true, complaint });
  } catch (err) { next(err); }
};

exports.deleteComplaint = async (req, res, next) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (err) { next(err); }
};
