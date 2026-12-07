const express = require('express');
const { listTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher } = require('../controllers/teacherController');

const router = express.Router();
router.route('/').get(listTeachers).post(createTeacher);
router.route('/:id').get(getTeacher).put(updateTeacher).patch(updateTeacher).delete(deleteTeacher);

module.exports = router;
