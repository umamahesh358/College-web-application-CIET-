const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadResume, uploadPhoto } = require('../middleware/upload');
const {
    getMyProfile,
    updateMyProfile,
    getDashboardData,
    uploadResume: uploadResumeController,
    uploadPhoto: uploadPhotoController,
    deleteResume,
    deletePhoto
} = require('../controllers/studentController');

// All routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

// Student profile routes
router.get('/profile', getMyProfile);
router.put('/profile', updateMyProfile);
router.get('/dashboard', getDashboardData);

// File upload routes
router.post('/upload-resume', uploadResume, uploadResumeController);
router.post('/upload-photo', uploadPhoto, uploadPhotoController);
router.delete('/resume', deleteResume);
router.delete('/photo', deletePhoto);

module.exports = router;
