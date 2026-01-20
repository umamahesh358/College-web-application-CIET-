const PlacementDrive = require('../models/PlacementDrive');
const Student = require('../models/Student');
const Application = require('../models/Application');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all active placement drives
// @route   GET /api/placement-drives
// @access  Private (Student)
const getActiveDrives = asyncHandler(async (req, res) => {
    const { search, minPackage, branch } = req.query;

    // Build query
    const query = {
        status: { $in: ['active', 'upcoming'] },
        applicationDeadline: { $gte: new Date() }
    };

    // Add search filter
    if (search) {
        query.$or = [
            { companyName: { $regex: search, $options: 'i' } },
            { jobRole: { $regex: search, $options: 'i' } }
        ];
    }

    // Add package filter
    if (minPackage) {
        query['package.min'] = { $gte: Number(minPackage) };
    }

    // Add branch filter
    if (branch) {
        query['eligibility.allowedBranches'] = branch;
    }

    const drives = await PlacementDrive.find(query)
        .sort({ applicationDeadline: 1 })
        .populate('createdBy', 'email');

    // Get student profile to check eligibility
    const student = await Student.findOne({ userId: req.user._id })
        .populate('department', 'code');

    // Get student's applications
    const studentApplications = await Application.find({ student: student._id })
        .select('drive');
    const appliedDriveIds = studentApplications.map(app => app.drive.toString());

    // Add eligibility and application status to each drive
    const drivesWithEligibility = drives.map(drive => {
        const eligibility = drive.checkEligibility(student);
        const hasApplied = appliedDriveIds.includes(drive._id.toString());

        return {
            ...drive.toObject(),
            isEligible: eligibility.eligible,
            eligibilityReasons: eligibility.reasons,
            hasApplied,
            canApply: eligibility.eligible && !hasApplied && drive.isAcceptingApplications()
        };
    });

    ApiResponse.success(res, drivesWithEligibility, 'Drives retrieved successfully');
});

// @desc    Get single drive details
// @route   GET /api/placement-drives/:id
// @access  Private (Student)
const getDriveDetails = asyncHandler(async (req, res) => {
    const drive = await PlacementDrive.findById(req.params.id)
        .populate('createdBy', 'email');

    if (!drive) {
        return ApiResponse.error(res, 'Drive not found', 404);
    }

    // Get student profile for eligibility check
    const student = await Student.findOne({ userId: req.user._id })
        .populate('department', 'code');

    // Check if student has applied
    const application = await Application.findOne({
        student: student._id,
        drive: drive._id
    });

    const eligibility = drive.checkEligibility(student);

    const driveDetails = {
        ...drive.toObject(),
        isEligible: eligibility.eligible,
        eligibilityReasons: eligibility.reasons,
        hasApplied: !!application,
        canApply: eligibility.eligible && !application && drive.isAcceptingApplications(),
        applicationStatus: application ? application.status : null
    };

    ApiResponse.success(res, driveDetails, 'Drive details retrieved successfully');
});

// @desc    Create placement drive (Admin/Placement Cell only)
// @route   POST /api/placement-drives
// @access  Private (Admin/Placement Cell)
const createDrive = asyncHandler(async (req, res) => {
    const driveData = {
        ...req.body,
        createdBy: req.user._id
    };

    const drive = await PlacementDrive.create(driveData);

    ApiResponse.success(res, drive, 'Drive created successfully', 201);
});

// @desc    Update placement drive
// @route   PUT /api/placement-drives/:id
// @access  Private (Admin/Placement Cell)
const updateDrive = asyncHandler(async (req, res) => {
    const drive = await PlacementDrive.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );

    if (!drive) {
        return ApiResponse.error(res, 'Drive not found', 404);
    }

    ApiResponse.success(res, drive, 'Drive updated successfully');
});

// @desc    Delete placement drive
// @route   DELETE /api/placement-drives/:id
// @access  Private (Admin/Placement Cell)
const deleteDrive = asyncHandler(async (req, res) => {
    const drive = await PlacementDrive.findByIdAndDelete(req.params.id);

    if (!drive) {
        return ApiResponse.error(res, 'Drive not found', 404);
    }

    // Also delete all applications for this drive
    await Application.deleteMany({ drive: req.params.id });

    ApiResponse.success(res, null, 'Drive deleted successfully');
});

module.exports = {
    getActiveDrives,
    getDriveDetails,
    createDrive,
    updateDrive,
    deleteDrive
};
