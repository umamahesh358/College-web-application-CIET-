const Certificate = require('../models/Certificate');
const Student = require('../models/Student');
const Class = require('../models/Class');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');

// @desc    Upload a new certificate
// @route   POST /api/certificates/upload
// @access  Private (Student)
const uploadCertificate = asyncHandler(async (req, res) => {
    if (!req.file) {
        return ApiResponse.error(res, 'No file uploaded', 400);
    }

    const { title, category } = req.body;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
        // Clean up uploaded file if student not found
        fs.unlinkSync(req.file.path);
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const certificate = await Certificate.create({
        student: student._id,
        title,
        category,
        fileUrl: `/uploads/certificates/${req.file.filename}`,
        filename: req.file.filename
    });

    ApiResponse.success(res, certificate, 'Certificate uploaded successfully', 201);
});

// @desc    Get logged-in student's certificates
// @route   GET /api/certificates/my-certificates
// @access  Private (Student)
const getMyCertificates = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
        return ApiResponse.error(res, 'Student profile not found', 404);
    }

    const certificates = await Certificate.find({ student: student._id })
        .sort({ uploadedAt: -1 });

    ApiResponse.success(res, certificates, 'Certificates retrieved successfully');
});

// @desc    Get pending certificates for class teacher
// @route   GET /api/certificates/pending
// @access  Private (Class Teacher)
const getPendingCertificates = asyncHandler(async (req, res) => {
    // Find class assigned to this teacher
    const assignedClass = await Class.findOne({ classTeacher: req.user._id });

    if (!assignedClass) {
        return ApiResponse.error(res, 'You are not assigned as a Class Teacher', 403);
    }

    // Find students in this class
    const students = await Student.find({ class: assignedClass._id }).select('_id');
    const studentIds = students.map(s => s._id);

    // Find pending certificates for these students
    const certificates = await Certificate.find({
        student: { $in: studentIds },
        status: 'pending'
    })
        .populate('student', 'name rollNumber')
        .sort({ uploadedAt: 1 });

    ApiResponse.success(res, certificates, 'Pending certificates retrieved successfully');
});

// @desc    Approve or Reject a certificate
// @route   PUT /api/certificates/:id/status
// @access  Private (Class Teacher)
const updateCertificateStatus = asyncHandler(async (req, res) => {
    const { status, remarks } = req.body;
    const { id } = req.params;

    if (!['approved', 'rejected'].includes(status)) {
        return ApiResponse.error(res, 'Invalid status. Must be approved or rejected', 400);
    }

    const certificate = await Certificate.findById(id).populate('student');
    if (!certificate) {
        return ApiResponse.error(res, 'Certificate not found', 404);
    }

    // Verify requesting user is the class teacher for this student
    const studentClass = await Class.findById(certificate.student.class);
    if (!studentClass || studentClass.classTeacher.toString() !== req.user._id.toString()) {
        return ApiResponse.error(res, 'Not authorized to review this certificate', 403);
    }

    certificate.status = status;
    certificate.remarks = remarks;
    certificate.reviewedBy = req.user._id;
    certificate.reviewedAt = Date.now();

    await certificate.save();

    ApiResponse.success(res, certificate, `Certificate ${status} successfully`);
});

// @desc    Delete a certificate
// @route   DELETE /api/certificates/:id
// @access  Private (Student)
const deleteCertificate = asyncHandler(async (req, res) => {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
        return ApiResponse.error(res, 'Certificate not found', 404);
    }

    const student = await Student.findOne({ userId: req.user._id });

    // Verify ownership
    if (certificate.student.toString() !== student._id.toString()) {
        return ApiResponse.error(res, 'Not authorized to delete this certificate', 403);
    }

    if (certificate.status === 'approved') {
        return ApiResponse.error(res, 'Cannot delete an approved certificate', 400);
    }

    // Delete file
    const filePath = path.join(__dirname, '../../uploads/certificates', certificate.filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    await certificate.deleteOne();

    ApiResponse.success(res, null, 'Certificate deleted successfully');
});

module.exports = {
    uploadCertificate,
    getMyCertificates,
    getPendingCertificates,
    updateCertificateStatus,
    deleteCertificate
};
