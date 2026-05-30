const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  allocatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  allocationDate: { type: Date, default: Date.now },
  vacatingDate: { type: Date },
  status: { type: String, enum: ['active', 'vacated', 'transferred'], default: 'active' },
  remarks: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Allocation', allocationSchema);
