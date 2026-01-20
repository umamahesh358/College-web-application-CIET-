const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    applyToDrive,
    getMyApplications,
    checkApplication,
    updateApplicationStatus
} = require('../controllers/applicationController');

// All routes require authentication
router.use(protect);

// Student routes
router.post('/apply', authorize('student'), applyToDrive);
router.get('/my-applications', authorize('student'), getMyApplications);
router.get('/drive/:driveId', authorize('student'), checkApplication);

// Placement Cell routes
router.put('/:id/status', authorize('admin', 'placement_cell'), updateApplicationStatus);

module.exports = router;
