const Room = require('../models/Room');
const Allocation = require('../models/Allocation');
const Student = require('../models/Student');

exports.getRooms = async (req, res, next) => {
  try {
    const { status, block, type, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (block) query.block = block;
    if (type) query.type = type;

    const rooms = await Room.find(query)
      .populate('warden', 'name email')
      .sort({ block: 1, roomNumber: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Room.countDocuments(query);
    res.json({ success: true, rooms, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate('warden', 'name email');
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

    const allocations = await Allocation.find({ room: room._id, status: 'active' })
      .populate({ path: 'student', populate: { path: 'user', select: 'name email phone' } });

    res.json({ success: true, room, allocations });
  } catch (err) { next(err); }
};

exports.createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, room });
  } catch (err) { next(err); }
};

exports.updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, room });
  } catch (err) { next(err); }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (room.occupiedCount > 0) return res.status(400).json({ success: false, message: 'Cannot delete occupied room' });
    await Room.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Room deleted' });
  } catch (err) { next(err); }
};

exports.allocateRoom = async (req, res, next) => {
  try {
    const { studentId, roomId, remarks } = req.body;
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (room.occupiedCount >= room.capacity) return res.status(400).json({ success: false, message: 'Room is full' });

    const existing = await Allocation.findOne({ student: studentId, status: 'active' });
    if (existing) return res.status(400).json({ success: false, message: 'Student already has an active allocation' });

    const allocation = await Allocation.create({
      student: studentId, room: roomId, allocatedBy: req.user._id, remarks
    });

    room.occupiedCount += 1;
    if (room.occupiedCount >= room.capacity) room.status = 'occupied';
    await room.save();

    await Student.findByIdAndUpdate(studentId, { hostelBlock: room.block });

    res.status(201).json({ success: true, allocation: await allocation.populate(['student', 'room']) });
  } catch (err) { next(err); }
};

exports.vacateRoom = async (req, res, next) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) return res.status(404).json({ success: false, message: 'Allocation not found' });

    allocation.status = 'vacated';
    allocation.vacatingDate = Date.now();
    await allocation.save();

    const room = await Room.findById(allocation.room);
    if (room) {
      room.occupiedCount = Math.max(0, room.occupiedCount - 1);
      if (room.occupiedCount < room.capacity) room.status = 'available';
      await room.save();
    }

    res.json({ success: true, message: 'Room vacated successfully', allocation });
  } catch (err) { next(err); }
};
