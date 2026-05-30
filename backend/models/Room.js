const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  block: { type: String, required: true },
  floor: { type: Number, required: true },
  type: { type: String, enum: ['Single', 'Double', 'Triple', 'Dormitory'], required: true },
  capacity: { type: Number, required: true },
  occupiedCount: { type: Number, default: 0 },
  pricePerMonth: { type: Number, required: true },
  amenities: [{ type: String }],
  status: { type: String, enum: ['available', 'occupied', 'maintenance', 'reserved'], default: 'available' },
  description: { type: String },
  images: [{ type: String }],
  warden: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Virtual for vacancy
roomSchema.virtual('vacantCount').get(function() {
  return this.capacity - this.occupiedCount;
});

roomSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Room', roomSchema);
