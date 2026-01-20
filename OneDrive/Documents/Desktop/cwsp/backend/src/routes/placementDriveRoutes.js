const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getActiveDrives,
    getDriveDetails,
    createDrive,
    updateDrive,
    deleteDrive
} = require('../controllers/placementDriveController');

// Student routes (require student role)
router.get('/', protect, authorize('student'), getActiveDrives);
router.get('/:id', protect, authorize('student'), getDriveDetails);

// Admin/Placement Cell routes
router.post('/', protect, authorize('admin', 'placement_cell'), createDrive);
router.put('/:id', protect, authorize('admin', 'placement_cell'), updateDrive);
router.delete('/:id', protect, authorize('admin', 'placement_cell'), deleteDrive);

module.exports = router;
