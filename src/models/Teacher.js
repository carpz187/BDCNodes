const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required.'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required.'], trim: true, lowercase: true, unique: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'] },
  subject: { type: String, required: [true, 'Subject is required.'], trim: true, maxlength: 100 },
  department: { type: String, required: [true, 'Department is required.'], trim: true, maxlength: 100 },
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
