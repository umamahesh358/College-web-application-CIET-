const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, 'Company name is required'],
            trim: true,
            index: true
        },
        companyLogo: {
            type: String,
            trim: true
        },
        jobRole: {
            type: String,
            required: [true, 'Job role is required'],
            trim: true
        },
        jobDescription: {
            type: String,
            trim: true
        },
        package: {
            min: {
                type: Number,
                required: true
            },
            max: {
                type: Number,
                required: true
            },
            currency: {
                type: String,
                default: 'INR'
            }
        },
        eligibility: {
            minCGPA: {
                type: Number,
                default: 0,
                min: 0,
                max: 10
            },
            maxBacklogs: {
                type: Number,
                default: 0,
                min: 0
            },
            allowedBranches: {
                type: [String],
                default: []
            },
            allowedBatches: {
                type: [String],
                default: []
            }
        },
        applicationDeadline: {
            type: Date,
            required: [true, 'Application deadline is required']
        },
        driveDate: {
            type: Date
        },
        venue: {
            type: String,
            trim: true
        },
        applicationCount: {
            type: Number,
            default: 0
        },
        maxApplications: {
            type: Number
        },
        status: {
            type: String,
            enum: ['upcoming', 'active', 'closed'],
            default: 'active'
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    },
    {
        timestamps: true
    }
);

// Index for searching
placementDriveSchema.index({ companyName: 'text', jobRole: 'text' });

// Method to check if drive is still accepting applications
placementDriveSchema.methods.isAcceptingApplications = function () {
    const now = new Date();
    const deadlinePassed = this.applicationDeadline < now;
    const maxReached = this.maxApplications && this.applicationCount >= this.maxApplications;
    const isClosed = this.status === 'closed';

    return !deadlinePassed && !maxReached && !isClosed;
};

// Method to check student eligibility
placementDriveSchema.methods.checkEligibility = function (student) {
    const reasons = [];
    let eligible = true;

    // Check CGPA
    if (student.cgpa < this.eligibility.minCGPA) {
        eligible = false;
        reasons.push(`Minimum CGPA required: ${this.eligibility.minCGPA}`);
    }

    // Check backlogs
    if (student.backlogs > this.eligibility.maxBacklogs) {
        eligible = false;
        reasons.push(`Maximum backlogs allowed: ${this.eligibility.maxBacklogs}`);
    }

    // Check branch
    if (this.eligibility.allowedBranches.length > 0) {
        const studentBranch = student.department?.code || student.department;
        if (!this.eligibility.allowedBranches.includes(studentBranch)) {
            eligible = false;
            reasons.push(`Only for branches: ${this.eligibility.allowedBranches.join(', ')}`);
        }
    }

    return { eligible, reasons };
};

const PlacementDrive = mongoose.model('PlacementDrive', placementDriveSchema);

module.exports = PlacementDrive;
