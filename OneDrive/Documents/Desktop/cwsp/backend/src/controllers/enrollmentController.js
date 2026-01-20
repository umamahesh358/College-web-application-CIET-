const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Student = require('../models/Student');
const ApiResponse = require('../utils/ApiResponse');

// @desc    Enroll in a course
// @route   POST /api/enrollments/enroll
// @access  Student
exports.enrollCourse = async (req, res, next) => {
    try {
        const { courseId, semester, academicYear } = req.body;
        const studentId = req.user.studentId;

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course || !course.isActive) {
            return ApiResponse.error(res, 'Course not found or inactive', 404);
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId,
            semester,
            academicYear,
            status: { $ne: 'dropped' }
        });

        if (existingEnrollment) {
            return ApiResponse.error(res, 'Already enrolled in this course', 400);
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: studentId,
            course: courseId,
            semester,
            academicYear,
            credits: course.credits
        });

        await enrollment.populate([
            { path: 'course', populate: { path: 'department' } },
            { path: 'student', select: 'rollNumber name' }
        ]);

        ApiResponse.success(res, enrollment, 'Successfully enrolled in course', 201);
    } catch (error) {
        if (error.code === 11000) {
            return ApiResponse.error(res, 'Already enrolled in this course', 400);
        }
        next(error);
    }
};

// @desc    Get student's enrollments
// @route   GET /api/enrollments/my-courses
// @access  Student
exports.getMyEnrollments = async (req, res, next) => {
    try {
        const studentId = req.user.studentId;
        const { semester, academicYear, status } = req.query;

        let query = { student: studentId };
        if (semester) query.semester = parseInt(semester);
        if (academicYear) query.academicYear = academicYear;
        if (status) query.status = status;
        else query.status = { $ne: 'dropped' }; // Exclude dropped by default

        const enrollments = await Enrollment.find(query)
            .populate({
                path: 'course',
                populate: { path: 'department', select: 'name code' }
            })
            .sort({ semester: -1, createdAt: -1 });

        ApiResponse.success(res, enrollments, 'Enrollments retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Drop a course
// @route   DELETE /api/enrollments/:id
// @access  Student
exports.dropCourse = async (req, res, next) => {
    try {
        const enrollment = await Enrollment.findOne({
            _id: req.params.id,
            student: req.user.studentId
        });

        if (!enrollment) {
            return ApiResponse.error(res, 'Enrollment not found', 404);
        }

        if (enrollment.status === 'completed') {
            return ApiResponse.error(res, 'Cannot drop completed course', 400);
        }

        enrollment.status = 'dropped';
        await enrollment.save();

        ApiResponse.success(res, enrollment, 'Course dropped successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Get enrollment statistics for a course
// @route   GET /api/enrollments/stats/:courseId
// @access  Admin, Faculty
exports.getEnrollmentStats = async (req, res, next) => {
    try {
        const { courseId } = req.params;

        const stats = await Enrollment.aggregate([
            { $match: { course: mongoose.Types.ObjectId(courseId) } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalEnrolled = await Enrollment.countDocuments({
            course: courseId,
            status: 'enrolled'
        });

        ApiResponse.success(res, { stats, totalEnrolled }, 'Enrollment stats retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Bulk enroll students (Admin)
// @route   POST /api/enrollments/bulk-enroll
// @access  Admin
exports.bulkEnroll = async (req, res, next) => {
    try {
        const { studentIds, courseId, semester, academicYear } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return ApiResponse.error(res, 'Course not found', 404);
        }

        const enrollments = [];
        const errors = [];

        for (const studentId of studentIds) {
            try {
                // Check if already enrolled
                const existing = await Enrollment.findOne({
                    student: studentId,
                    course: courseId,
                    semester,
                    academicYear
                });

                if (!existing) {
                    const enrollment = await Enrollment.create({
                        student: studentId,
                        course: courseId,
                        semester,
                        academicYear,
                        credits: course.credits
                    });
                    enrollments.push(enrollment);
                }
            } catch (err) {
                errors.push({ studentId, error: err.message });
            }
        }

        ApiResponse.success(res, {
            enrolled: enrollments.length,
            errors: errors.length,
            details: { enrollments, errors }
        }, `Bulk enrollment completed: ${enrollments.length} enrolled, ${errors.length} errors`);
    } catch (error) {
        next(error);
    }
};
