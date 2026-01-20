const express = require('express');
const router = express.Router();
const {
    getAssignedCourses,
    getCourseStudents,
    updateMarks,
    updateAttendance
} = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/auth');

// Apply protection and role authorization to all routes
router.use(protect);
router.use(authorize('teacher', 'admin', 'hod')); // Admin/HOD can also view/edit technically

router.get('/courses', getAssignedCourses);
router.get('/courses/:courseId/students', getCourseStudents);
router.put('/enrollments/:enrollmentId/marks', updateMarks);
router.put('/enrollments/:enrollmentId/attendance', updateAttendance);

module.exports = router;
