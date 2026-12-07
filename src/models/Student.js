const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required.'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    course: { type: String, required: [true, 'Course is required.'], trim: true },
    yearLevel: { type: Number, required: [true, 'Year level is required.'], min: 1, max: 6 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
