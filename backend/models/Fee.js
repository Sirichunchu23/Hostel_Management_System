const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount: { type: Number, required: true },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  status: { type: String, enum: ['pending', 'paid', 'overdue', 'waived'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cash', 'online', 'bank_transfer', 'upi'], default: 'cash' },
  transactionId: { type: String },
  receiptNumber: { type: String, unique: true, sparse: true },
  remarks: { type: String },
  collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Auto-generate receipt number
feeSchema.pre('save', async function(next) {
  if (this.status === 'paid' && !this.receiptNumber) {
    const count = await mongoose.model('Fee').countDocuments({ status: 'paid' });
    this.receiptNumber = `RCP${new Date().getFullYear()}${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
