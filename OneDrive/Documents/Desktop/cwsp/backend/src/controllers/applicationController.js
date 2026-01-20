const Application = require('../models/Application');
const PlacementDrive = require('../models/PlacementDrive');
const Student = require('../models/Student');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Apply to a placement drive
// @route   POST /api/applications/apply
// @access  Private (Student)
const applyToDrive = asyncHandler(async (req, res) => {
    const { driveId } = req.body;

    // Get student profile
    const student = await Student.findOne({ userId: req.user._id })
        .populate('department', 'code');

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    // Get drive details
    const drive = await PlacementDrive.findById(driveId);

    if (!drive) {
        return ApiResponse.error(res, 'Drive not found', 404);
    }

    // Check if drive is still accepting applications
    if (!drive.isAcceptingApplications()) {
        return ApiResponse.error(res, 'This drive is no longer accepting applications', 400);
    }

    // Check duplicate application
    const existingApplication = await Application.findOne({
        student: student._id,
        drive: driveId
    });

    if (existingApplication) {
        return ApiResponse.error(res, 'You have already applied to this drive', 400);
    }

    // Check eligibility
    const eligibility = drive.checkEligibility(student);

    if (!eligibility.eligible) {
        return ApiResponse.error(
            res,
            `You are not eligible for this drive. Reasons: ${eligibility.reasons.join(', ')}`,
            403
        );
    }

    // Create application
    const application = await Application.create({
        student: student._id,
        drive: driveId,
        resume: student.resume?.url,
        isEligible: true
    });

    // Increment application count on drive
    drive.applicationCount += 1;
    await drive.save();

    // Populate and return
    const populatedApplication = await Application.findById(application._id)
        .populate('drive', 'companyName jobRole package applicationDeadline')
        .populate('student', 'name rollNumber');

    ApiResponse.success(res, populatedApplication, 'Application submitted successfully', 201);
});

// @desc    Get student's applications
// @route   GET /api/applications/my-applications
// @access  Private (Student)
const getMyApplications = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const applications = await Application.find({ student: student._id })
        .populate('drive', 'companyName jobRole package applicationDeadline driveDate status')
        .sort({ appliedAt: -1 });

    ApiResponse.success(res, applications, 'Applications retrieved successfully');
});

// @desc    Check if student has applied to a drive
// @route   GET /api/applications/drive/:driveId
// @access  Private (Student)
const checkApplication = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const application = await Application.findOne({
        student: student._id,
        drive: req.params.driveId
    });

    ApiResponse.success(res, {
        hasApplied: !!application,
        application: application || null
    }, 'Application status retrieved');
});

// @desc    Update application status (Placement Cell only)
// @route   PUT /api/applications/:id/status
// @access  Private (Placement Cell)
const updateApplicationStatus = asyncHandler(async (req, res) => {
    const { status, remarks } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
        return ApiResponse.error(res, 'Application not found', 404);
    }

    application.updateStatus(status, req.user._id, remarks);
    await application.save();

    const updatedApplication = await Application.findById(application._id)
        .populate('drive', 'companyName jobRole')
        .populate('student', 'name rollNumber');

    ApiResponse.success(res, updatedApplication, 'Application status updated successfully');
});

module.exports = {
    applyToDrive,
    getMyApplications,
    checkApplication,
    updateApplicationStatus
};
