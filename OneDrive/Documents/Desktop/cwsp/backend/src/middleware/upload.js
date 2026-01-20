const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../../uploads');
const resumesDir = path.join(uploadDir, 'resumes');
const photosDir = path.join(uploadDir, 'photos');
const certificatesDir = path.join(uploadDir, 'certificates');

[uploadDir, resumesDir, photosDir, certificatesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure storage for resumes
const resumeStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, resumesDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, req.user._id + '_' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for photos
const photoStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, photosDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, req.user._id + '_' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for certificates
const certificateStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, certificatesDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, req.user._id + '_' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for resumes (PDF only)
const resumeFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed for resume'), false);
    }
};

// File filter for photos (images only)
const photoFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, JPG, and PNG files are allowed for photos'), false);
    }
};

// File filter for certificates (PDF and Images)
const certificateFilter = (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, JPG, and PNG files are allowed for certificates'), false);
    }
};

// Create upload middleware instances
const uploadResume = multer({
    storage: resumeStorage,
    fileFilter: resumeFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('resume');

const uploadPhoto = multer({
    storage: photoStorage,
    fileFilter: photoFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB
    }
}).single('photo');

const uploadCertificate = multer({
    storage: certificateStorage,
    fileFilter: certificateFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
}).single('certificate');

module.exports = {
    uploadResume,
    uploadPhoto,
    uploadCertificate
};
