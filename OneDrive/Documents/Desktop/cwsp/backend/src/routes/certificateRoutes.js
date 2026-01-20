const express = require('express');
const router = express.Router();
const {
    uploadCertificate,
    getMyCertificates,
    getPendingCertificates,
    updateCertificateStatus,
    deleteCertificate
} = require('../controllers/certificateController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Apply protection to all routes
router.use(protect);

// Student routes
router.post('/upload', authorize('student'), upload.uploadCertificate, uploadCertificate);
router.get('/my-certificates', authorize('student'), getMyCertificates);
router.delete('/:id', authorize('student'), deleteCertificate);

// Class Teacher routes
router.get('/pending', authorize('class_teacher', 'admin'), getPendingCertificates);
router.put('/:id/status', authorize('class_teacher', 'admin'), updateCertificateStatus);

module.exports = router;
