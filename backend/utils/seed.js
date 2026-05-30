const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Student = require('../models/Student');
const Room = require('../models/Room');
const Fee = require('../models/Fee');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hostel_management';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB Connected:', mongoose.connection.host);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('Make sure MongoDB is running. URI:', MONGO_URI);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    Room.deleteMany({}),
    Fee.deleteMany({}),
    Complaint.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Create Admin ──────────────────────────────────────────
  const admin = await User.create({
    name: 'System Administrator',
    email: 'admin@hostel.com',
    password: 'admin@123',
    role: 'admin',
    phone: '9999000001',
    isActive: true,
  });
  console.log('👤 Admin created:', admin.email);

  // ── Create Warden ─────────────────────────────────────────
  const warden = await User.create({
    name: 'Rajesh Kumar',
    email: 'warden@hostel.com',
    password: 'warden@123',
    role: 'warden',
    phone: '9999000002',
    isActive: true,
  });
  console.log('👤 Warden created:', warden.email);

  // ── Create Student Users ──────────────────────────────────
  const studentUsers = await User.insertMany([
    { name: 'Arjun Sharma',  email: 'arjun@student.com',  password: 'student@123', role: 'student', phone: '9876543210', isActive: true },
    { name: 'Priya Patel',   email: 'priya@student.com',  password: 'student@123', role: 'student', phone: '9876543211', isActive: true },
    { name: 'Rohit Singh',   email: 'rohit@student.com',  password: 'student@123', role: 'student', phone: '9876543212', isActive: true },
    { name: 'Anjali Verma',  email: 'anjali@student.com', password: 'student@123', role: 'student', phone: '9876543213', isActive: true },
    { name: 'Vikram Nair',   email: 'vikram@student.com', password: 'student@123', role: 'student', phone: '9876543214', isActive: true },
    { name: 'Sneha Gupta',   email: 'sneha@student.com',  password: 'student@123', role: 'student', phone: '9876543215', isActive: true },
  ]);
  console.log(`👥 ${studentUsers.length} student users created`);

  // NOTE: insertMany does NOT trigger pre-save hooks (bcrypt hashing).
  // We must hash passwords manually for students inserted via insertMany.
  // The admin and warden above use .create() so they are hashed automatically.
  // Re-hash all student passwords now:
  const bcrypt2 = require('bcryptjs');
  for (const u of studentUsers) {
    const salt = await bcrypt2.genSalt(10);
    u.password = await bcrypt2.hash('student@123', salt);
    await u.save();
  }
  console.log('🔒 Student passwords hashed');

  // ── Create Student Profiles ───────────────────────────────
  const students = await Student.insertMany([
    { user: studentUsers[0]._id, course: 'B.Tech', year: 2, department: 'Computer Science',  gender: 'Male',   rollNumber: 'CS2022001', parentName: 'Suresh Sharma', parentPhone: '9876001001', bloodGroup: 'O+' },
    { user: studentUsers[1]._id, course: 'B.Tech', year: 3, department: 'Electronics',        gender: 'Female', rollNumber: 'EC2021002', parentName: 'Mohan Patel',   parentPhone: '9876001002', bloodGroup: 'A+' },
    { user: studentUsers[2]._id, course: 'MBA',    year: 1, department: 'Management',         gender: 'Male',   rollNumber: 'MB2023001', parentName: 'Rajan Singh',   parentPhone: '9876001003', bloodGroup: 'B+' },
    { user: studentUsers[3]._id, course: 'B.Sc',   year: 2, department: 'Physics',            gender: 'Female', rollNumber: 'PH2022003', parentName: 'Anil Verma',    parentPhone: '9876001004', bloodGroup: 'AB+' },
    { user: studentUsers[4]._id, course: 'B.Tech', year: 4, department: 'Mechanical',         gender: 'Male',   rollNumber: 'ME2020005', parentName: 'Gopal Nair',    parentPhone: '9876001005', bloodGroup: 'O-' },
    { user: studentUsers[5]._id, course: 'M.Tech', year: 1, department: 'Computer Science',  gender: 'Female', rollNumber: 'MC2023002', parentName: 'Ramesh Gupta',  parentPhone: '9876001006', bloodGroup: 'A-' },
  ]);
  console.log(`🎓 ${students.length} student profiles created`);

  // ── Create Rooms ──────────────────────────────────────────
  const rooms = await Room.insertMany([
    { roomNumber: 'A-101', block: 'A', floor: 1, type: 'Single',    capacity: 1, occupiedCount: 0, pricePerMonth: 3000, amenities: ['AC', 'WiFi', 'Attached Bathroom'], status: 'available', warden: warden._id },
    { roomNumber: 'A-102', block: 'A', floor: 1, type: 'Double',    capacity: 2, occupiedCount: 0, pricePerMonth: 2500, amenities: ['WiFi', 'Attached Bathroom'],       status: 'available', warden: warden._id },
    { roomNumber: 'A-103', block: 'A', floor: 1, type: 'Triple',    capacity: 3, occupiedCount: 0, pricePerMonth: 2000, amenities: ['WiFi', 'Common Bathroom'],         status: 'available' },
    { roomNumber: 'B-201', block: 'B', floor: 2, type: 'Double',    capacity: 2, occupiedCount: 0, pricePerMonth: 2500, amenities: ['AC', 'WiFi'],                      status: 'available', warden: warden._id },
    { roomNumber: 'B-202', block: 'B', floor: 2, type: 'Single',    capacity: 1, occupiedCount: 0, pricePerMonth: 3500, amenities: ['AC', 'WiFi', 'Mini-fridge'],       status: 'available' },
    { roomNumber: 'C-301', block: 'C', floor: 3, type: 'Dormitory', capacity: 6, occupiedCount: 0, pricePerMonth: 1500, amenities: ['WiFi', 'Common Bathroom', 'Locker'], status: 'available' },
    { roomNumber: 'B-203', block: 'B', floor: 2, type: 'Triple',    capacity: 3, occupiedCount: 0, pricePerMonth: 2000, amenities: ['WiFi'],                             status: 'maintenance' },
  ]);
  console.log(`🏠 ${rooms.length} rooms created`);

  // ── Create Fees ───────────────────────────────────────────
  const now = new Date();
  const m = now.getMonth() + 1;
  const y = now.getFullYear();
  await Fee.insertMany([
    { student: students[0]._id, amount: 2500, month: m, year: y, dueDate: new Date(y, m - 1, 10), status: 'paid',    paidDate: new Date(), paymentMethod: 'online' },
    { student: students[1]._id, amount: 2500, month: m, year: y, dueDate: new Date(y, m - 1, 10), status: 'pending' },
    { student: students[2]._id, amount: 2500, month: m, year: y, dueDate: new Date(y, m - 2, 10), status: 'overdue' },
    { student: students[3]._id, amount: 2000, month: m, year: y, dueDate: new Date(y, m - 1, 10), status: 'paid',    paidDate: new Date(), paymentMethod: 'cash' },
    { student: students[4]._id, amount: 3000, month: m, year: y, dueDate: new Date(y, m - 1, 10), status: 'pending' },
  ]);
  console.log('💰 Fee records created');

  // ── Create Complaints ─────────────────────────────────────
  await Complaint.insertMany([
    { student: students[0]._id, title: 'Water leakage in bathroom',  description: 'There is a constant water leak from the pipe in the attached bathroom.', category: 'Maintenance', priority: 'high',   status: 'in_progress', assignedTo: warden._id },
    { student: students[1]._id, title: 'WiFi not working',           description: 'The WiFi connection has been down since yesterday evening.',              category: 'Internet',     priority: 'medium', status: 'pending' },
    { student: students[2]._id, title: 'Room cleanliness issue',     description: 'The corridor on floor 2 has not been cleaned for 3 days.',               category: 'Cleanliness',  priority: 'low',    status: 'resolved',    resolvedAt: new Date() },
    { student: students[3]._id, title: 'Electricity fluctuation',    description: 'Frequent power fluctuations are damaging electronic devices.',           category: 'Electricity',  priority: 'urgent', status: 'pending' },
  ]);
  console.log('📋 Complaints created');

  // ── Create Notifications ──────────────────────────────────
  await Notification.insertMany([
    { title: 'Fee Payment Reminder',    message: 'Last date for hostel fee payment is 10th of this month. Pay before the deadline to avoid late charges.', type: 'fee_reminder',  targetRole: 'student', createdBy: admin._id, priority: 'high',   isActive: true },
    { title: 'Hostel Maintenance Notice', message: 'Block B will undergo scheduled maintenance on Saturday from 8 AM to 2 PM. Water supply will be interrupted.', type: 'maintenance', targetRole: 'all',     createdBy: admin._id, priority: 'normal', isActive: true },
    { title: 'Welcome Notice',          message: 'Welcome to HostelMS! Room allocations for the new semester are now available. Contact warden for details.', type: 'announcement', targetRole: 'all',     createdBy: admin._id, priority: 'normal', isActive: true },
  ]);
  console.log('🔔 Notifications created');

  console.log('\n✅ Database seeded successfully!\n');
  console.log('='.repeat(40));
  console.log('LOGIN CREDENTIALS');
  console.log('='.repeat(40));
  console.log('Admin:   admin@hostel.com   / admin@123');
  console.log('Warden:  warden@hostel.com  / warden@123');
  console.log('Student: arjun@student.com  / student@123');
  console.log('='.repeat(40));

  process.exit(0);
};

seedData().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
