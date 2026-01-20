const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    enrollCourse,
    getMyEnrollments,
    dropCourse,
    getEnrollmentStats,
    bulkEnroll
} = require('../controllers/enrollmentController');

// Student routes
router.post('/enroll', protect, authorize('student'), enrollCourse);
router.get('/my-courses', protect, authorize('student'), getMyEnrollments);
router.delete('/:id', protect, authorize('student'), dropCourse);

// Admin/Faculty routes
router.get('/stats/:courseId', protect, authorize('admin', 'faculty'), getEnrollmentStats);
router.post('/bulk-enroll', protect, authorize('admin'), bulkEnroll);

module.exports = router;
