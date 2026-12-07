const mongoose = require('mongoose');
const Student = require('../models/Student');

async function listStudents(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || '').trim();
    const filter = search && mongoose.isValidObjectId(search) ? { _id: search } : {};
    const [students, total] = await Promise.all([
      Student.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Student.countDocuments(filter),
    ]);
    res.json({ students, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  }
  catch (error) { next(error); }
}

async function getStudent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json(student);
  } catch (error) { next(error); }
}

async function createStudent(req, res, next) {
  try { res.status(201).json(await Student.create(req.body)); }
  catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That email address is already in use.' });
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: error.message });
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json(student);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That email address is already in use.' });
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: error.message });
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ message: 'Student deleted.', student });
  } catch (error) { next(error); }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
