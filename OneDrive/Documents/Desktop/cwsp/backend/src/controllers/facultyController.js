const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get courses assigned to the logged-in faculty
// @route   GET /api/faculty/courses
// @access  Private (Faculty)
const getAssignedCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find({ faculty: req.user._id })
        .populate('department', 'code name')
        .sort({ semester: 1, code: 1 });

    ApiResponse.success(res, courses, 'Assigned courses retrieved successfully');
});

// @desc    Get students enrolled in a specific course
// @route   GET /api/faculty/courses/:courseId/students
// @access  Private (Faculty)
const getCourseStudents = asyncHandler(async (req, res) => {
    const { courseId } = req.params;

    // Verify the course belongs to the faculty
    const course = await Course.findOne({ _id: courseId, faculty: req.user._id });
    if (!course) {
        return ApiResponse.error(res, 'Course not found or not assigned to you', 404);
    }

    const enrollments = await Enrollment.find({ course: courseId })
        .populate({
            path: 'student',
            select: 'rollNumber name email photoUrl',
            populate: { path: 'department', select: 'code' }
        })
        .sort('student.rollNumber');

    ApiResponse.success(res, enrollments, 'Student list retrieved successfully');
});

// @desc    Update marks for a student in a course
// @route   PUT /api/faculty/enrollments/:enrollmentId/marks
// @access  Private (Faculty)
const updateMarks = asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    const { internal, external } = req.body; // internal: { test1, test2, assignments }

    const enrollment = await Enrollment.findById(enrollmentId).populate('course');

    if (!enrollment) {
        return ApiResponse.error(res, 'Enrollment not found', 404);
    }

    // Verify faculty ownership
    if (enrollment.course.faculty.toString() !== req.user._id.toString()) {
        return ApiResponse.error(res, 'Not authorized to update marks for this course', 403);
    }

    // Update internals if provided
    if (internal) {
        if (internal.test1 !== undefined) enrollment.marks.internals.test1 = internal.test1;
        if (internal.test2 !== undefined) enrollment.marks.internals.test2 = internal.test2;
        if (internal.assignments !== undefined) enrollment.marks.internals.assignments = internal.assignments;
    }

    // Update external if provided
    if (external !== undefined) {
        enrollment.marks.external = external;
    }

    // Recalculate totals and grade
    enrollment.calculateGrade();
    await enrollment.save();

    ApiResponse.success(res, enrollment, 'Marks updated successfully');
});

// @desc    Update attendance for a student in a course
// @route   PUT /api/faculty/enrollments/:enrollmentId/attendance
// @access  Private (Faculty)
const updateAttendance = asyncHandler(async (req, res) => {
    const { enrollmentId } = req.params;
    const { totalClasses, attendedClasses } = req.body;

    const enrollment = await Enrollment.findById(enrollmentId).populate('course');

    if (!enrollment) {
        return ApiResponse.error(res, 'Enrollment not found', 404);
    }

    // Verify faculty ownership
    if (enrollment.course.faculty.toString() !== req.user._id.toString()) {
        return ApiResponse.error(res, 'Not authorized to update attendance for this course', 403);
    }

    if (totalClasses !== undefined) enrollment.attendance.totalClasses = totalClasses;
    if (attendedClasses !== undefined) enrollment.attendance.attendedClasses = attendedClasses;

    enrollment.calculateAttendancePercentage();
    await enrollment.save();

    ApiResponse.success(res, enrollment, 'Attendance updated successfully');
});

module.exports = {
    getAssignedCourses,
    getCourseStudents,
    updateMarks,
    updateAttendance
};
