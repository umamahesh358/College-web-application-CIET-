const Student = require('../models/Student');
const Department = require('../models/Department');
const Class = require('../models/Class');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');

// @desc    Get student's own profile
// @route   GET /api/students/profile
// @access  Private (Student only)
const getMyProfile = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id })
        .populate('department', 'name code')
        .populate('class', 'name section semester')
        .populate('classTeacher', 'email');

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, {
        student,
        profileCompletion
    }, 'Profile retrieved successfully');
});

// @desc    Update student's own profile
// @route   PUT /api/students/profile
// @access  Private (Student only)
const updateMyProfile = asyncHandler(async (req, res) => {
    const allowedUpdates = [
        'name',
        'githubUrl',
        'linkedinUrl',
        'hobbies',
        'skills'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
            updates[key] = req.body[key];
        }
    });

    const student = await Student.findOneAndUpdate(
        { userId: req.user._id },
        updates,
        { new: true, runValidators: true }
    ).populate('department', 'name code')
        .populate('class', 'name section semester');

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, {
        student,
        profileCompletion
    }, 'Profile updated successfully');
});

// @desc    Get student dashboard data
// @route   GET /api/students/dashboard
// @access  Private (Student only)
const getDashboardData = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id })
        .populate('department', 'name code')
        .populate('class', 'name section semester')
        .populate('classTeacher', 'email');

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const profileCompletion = student.calculateProfileCompletion();

    // TODO: Get certificates count, applications count, etc. (Phase 5-7)
    const dashboardData = {
        profile: student,
        stats: {
            cgpa: student.cgpa,
            backlogs: student.backlogs,
            placementStatus: student.placementStatus,
            profileCompletion,
            certificatesCount: 0, // Will be implemented in Phase 5
            applicationsCount: 0, // Will be implemented in Phase 7
            eligibleDrivesCount: 0 // Will be implemented in Phase 7
        }
    };

    ApiResponse.success(res, dashboardData, 'Dashboard data retrieved successfully');
});

// @desc    Upload resume
// @route   POST /api/students/upload-resume
// @access  Private (Student only)
const uploadResume = asyncHandler(async (req, res) => {
    if (!req.file) {
        return ApiResponse.error(res, 'No file uploaded', 400);
    }

    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    // Delete old resume file if exists
    if (student.resume && student.resume.filename) {
        const oldPath = path.join(__dirname, '../../uploads/resumes', student.resume.filename);
        if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
        }
    }

    // Update student with new resume
    student.resume = {
        url: `/uploads/resumes/${req.file.filename}`,
        filename: req.file.filename,
        uploadedAt: new Date()
    };

    await student.save();

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, {
        resume: student.resume,
        profileCompletion
    }, 'Resume uploaded successfully');
});

// @desc    Upload photo
// @route   POST /api/students/upload-photo
// @access  Private (Student only)
const uploadPhoto = asyncHandler(async (req, res) => {
    if (!req.file) {
        return ApiResponse.error(res, 'No file uploaded', 400);
    }

    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    // Delete old photo file if exists
    if (student.profilePhoto && student.profilePhoto.filename) {
        const oldPath = path.join(__dirname, '../../uploads/photos', student.profilePhoto.filename);
        if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
        }
    }

    // Update student with new photo
    student.profilePhoto = {
        url: `/uploads/photos/${req.file.filename}`,
        filename: req.file.filename
    };

    await student.save();

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, {
        profilePhoto: student.profilePhoto,
        profileCompletion
    }, 'Photo uploaded successfully');
});

// @desc    Delete resume
// @route   DELETE /api/students/resume
// @access  Private (Student only)
const deleteResume = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    if (!student.resume || !student.resume.filename) {
        return ApiResponse.error(res, 'No resume to delete', 404);
    }

    // Delete file
    const filePath = path.join(__dirname, '../../uploads/resumes', student.resume.filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    // Remove from database
    student.resume = undefined;
    await student.save();

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, { profileCompletion }, 'Resume deleted successfully');
});

// @desc    Delete photo
// @route   DELETE /api/students/photo
// @access  Private (Student only)
const deletePhoto = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    if (!student.profilePhoto || !student.profilePhoto.filename) {
        return ApiResponse.error(res, 'No photo to delete', 404);
    }

    // Delete file
    const filePath = path.join(__dirname, '../../uploads/photos', student.profilePhoto.filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    // Remove from database
    student.profilePhoto = undefined;
    await student.save();

    const profileCompletion = student.calculateProfileCompletion();

    ApiResponse.success(res, { profileCompletion }, 'Photo deleted successfully');
});

module.exports = {
    getMyProfile,
    updateMyProfile,
    getDashboardData,
    uploadResume,
    uploadPhoto,
    deleteResume,
    deletePhoto
};
