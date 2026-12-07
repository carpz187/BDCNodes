const mongoose = require('mongoose');
const Teacher = require('../models/Teacher');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function listTeachers(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || '').trim();
    const filter = search ? { $or: ['name', 'email', 'subject', 'department'].map((field) => ({ [field]: { $regex: escapeRegex(search), $options: 'i' } })) } : {};
    const [teachers, total] = await Promise.all([
      Teacher.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Teacher.countDocuments(filter),
    ]);
    res.json({ teachers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
}

async function getTeacher(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid teacher ID.' });
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    res.json(teacher);
  } catch (error) { next(error); }
}

async function createTeacher(req, res, next) {
  try { res.status(201).json(await Teacher.create(req.body)); }
  catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That email address is already in use.' });
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: error.message });
    next(error);
  }
}

async function updateTeacher(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid teacher ID.' });
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    res.json(teacher);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That email address is already in use.' });
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: error.message });
    next(error);
  }
}

async function deleteTeacher(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid teacher ID.' });
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    res.json({ message: 'Teacher deleted.', teacher });
  } catch (error) { next(error); }
}

module.exports = { listTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher };
