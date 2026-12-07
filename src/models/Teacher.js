const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required.'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required.'], trim: true, lowercase: true, unique: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'] },
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
