const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['announcement', 'fee_reminder', 'maintenance', 'event', 'alert', 'general'], default: 'general' },
  targetRole: { type: String, enum: ['all', 'student', 'warden', 'admin'], default: 'all' },
  targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // specific user
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  expiresAt: { type: Date },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
