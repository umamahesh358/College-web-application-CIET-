const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getCourses,
    getCourseDetails,
    getCoursesForSemester,
    createCourse,
    updateCourse,
    deleteCourse
} = require('../controllers/courseController');

// Public/Student routes
router.get('/', protect, getCourses);
router.get('/:id', protect, getCourseDetails);
router.get('/semester/:semester/:departmentId', protect, getCoursesForSemester);

// Admin routes
router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

module.exports = router;
