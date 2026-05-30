const Fee = require('../models/Fee');
const Student = require('../models/Student');

exports.getFees = async (req, res, next) => {
  try {
    const { studentId, status, month, year, page = 1, limit = 20 } = req.query;
    const query = {};
    if (studentId) query.student = studentId;
    if (status) query.status = status;
    if (month) query.month = month;
    if (year) query.year = year;

    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) query.student = student._id;
    }

    const fees = await Fee.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('collectedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Fee.countDocuments(query);
    const totalAmount = await Fee.aggregate([
      { $match: { ...query, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({ success: true, fees, total, totalCollected: totalAmount[0]?.total || 0 });
  } catch (err) { next(err); }
};

exports.getFee = async (req, res, next) => {
  try {
    const fee = await Fee.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email phone' } })
      .populate('collectedBy', 'name');
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found' });
    res.json({ success: true, fee });
  } catch (err) { next(err); }
};

exports.createFee = async (req, res, next) => {
  try {
    const fee = await Fee.create({ ...req.body, collectedBy: req.user._id });
    res.status(201).json({ success: true, fee });
  } catch (err) { next(err); }
};

exports.updateFee = async (req, res, next) => {
  try {
    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      { ...req.body, collectedBy: req.user._id },
      { new: true, runValidators: true }
    ).populate({ path: 'student', populate: { path: 'user', select: 'name email' } });

    if (!fee) return res.status(404).json({ success: false, message: 'Fee not found' });

    // Update student fee status
    if (fee.status === 'paid') {
      await Student.findByIdAndUpdate(fee.student, { feeStatus: 'paid' });
    }

    res.json({ success: true, fee });
  } catch (err) { next(err); }
};

exports.markAsPaid = async (req, res, next) => {
  try {
    const { paymentMethod, transactionId } = req.body;
    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paidDate: Date.now(), paymentMethod, transactionId, collectedBy: req.user._id },
      { new: true }
    );
    if (!fee) return res.status(404).json({ success: false, message: 'Fee not found' });
    await Student.findByIdAndUpdate(fee.student, { feeStatus: 'paid' });
    res.json({ success: true, fee, message: 'Payment recorded successfully' });
  } catch (err) { next(err); }
};

exports.generateBulkFees = async (req, res, next) => {
  try {
    const { month, year, amount, dueDate } = req.body;
    const students = await Student.find({ status: 'active' });
    const feeRecords = students.map(s => ({
      student: s._id, amount, month, year,
      dueDate: new Date(dueDate), status: 'pending'
    }));
    const fees = await Fee.insertMany(feeRecords, { ordered: false }).catch(e => e);
    res.status(201).json({ success: true, message: `Generated fees for ${students.length} students` });
  } catch (err) { next(err); }
};
