const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: String, unique: true },
  rollNumber: { type: String, unique: true, sparse: true },
  course: { type: String, required: true },
  year: { type: Number, required: true, min: 1, max: 6 },
  department: { type: String, required: true },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  parentName: { type: String },
  parentPhone: { type: String },
  parentEmail: { type: String },
  emergencyContact: { type: String },
  admissionDate: { type: Date, default: Date.now },
  hostelBlock: { type: String },
  status: { type: String, enum: ['active', 'inactive', 'graduated', 'suspended'], default: 'active' },
  feeStatus: { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending' },
  bloodGroup: { type: String },
  idProof: { type: String }, // file path
}, { timestamps: true });

// Auto-generate studentId
studentSchema.pre('save', async function(next) {
  if (!this.studentId) {
    const count = await mongoose.model('Student').countDocuments();
    this.studentId = `HMS${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Student', studentSchema);
