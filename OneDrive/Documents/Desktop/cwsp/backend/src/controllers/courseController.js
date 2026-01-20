const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const ApiResponse = require('../utils/ApiResponse');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Protected
exports.getCourses = async (req, res, next) => {
    try {
        const { department, semester, type, search } = req.query;

        let query = { isActive: true };

        if (department) query.department = department;
        if (semester) query.semester = parseInt(semester);
        if (type) query.type = type;
        if (search) {
            query.$or = [
                { code: new RegExp(search, 'i') },
                { name: new RegExp(search, 'i') }
            ];
        }

        const courses = await Course.find(query)
            .populate('department', 'name code')
            .sort({ semester: 1, code: 1 });

        ApiResponse.success(res, courses, 'Courses retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Get course details
// @route   GET /api/courses/:id
// @access  Protected
exports.getCourseDetails = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('department', 'name code');

        if (!course) {
            return ApiResponse.error(res, 'Course not found', 404);
        }

        // Get enrollment count
        const enrollmentCount = await Enrollment.countDocuments({
            course: course._id,
            status: 'enrolled'
        });

        const courseData = course.toObject();
        courseData.enrollmentCount = enrollmentCount;

        ApiResponse.success(res, courseData, 'Course details retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Get courses for specific semester and department
// @route   GET /api/courses/semester/:semester/:departmentId
// @access  Protected
exports.getCoursesForSemester = async (req, res, next) => {
    try {
        const { semester, departmentId } = req.params;

        const courses = await Course.find({
            semester: parseInt(semester),
            department: departmentId,
            isActive: true
        }).populate('department', 'name code');

        ApiResponse.success(res, courses, 'Semester courses retrieved successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Admin only
exports.createCourse = async (req, res, next) => {
    try {
        const course = await Course.create(req.body);
        await course.populate('department', 'name code');

        ApiResponse.success(res, course, 'Course created successfully', 201);
    } catch (error) {
        if (error.code === 11000) {
            return ApiResponse.error(res, 'Course code already exists', 400);
        }
        next(error);
    }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Admin only
exports.updateCourse = async (req, res, next) => {
    try {
        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('department', 'name code');

        if (!course) {
            return ApiResponse.error(res, 'Course not found', 404);
        }

        ApiResponse.success(res, course, 'Course updated successfully');
    } catch (error) {
        next(error);
    }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Admin only
exports.deleteCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return ApiResponse.error(res, 'Course not found', 404);
        }

        // Check if any students are enrolled
        const enrollmentCount = await Enrollment.countDocuments({
            course: course._id,
            status: 'enrolled'
        });

        if (enrollmentCount > 0) {
            return ApiResponse.error(res, 'Cannot delete course with active enrollments', 400);
        }

        // Soft delete - set isActive to false
        course.isActive = false;
        await course.save();

        ApiResponse.success(res, null, 'Course deleted successfully');
    } catch (error) {
        next(error);
    }
};
