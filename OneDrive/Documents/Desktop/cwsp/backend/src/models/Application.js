const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: true,
            index: true
        },
        drive: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PlacementDrive',
            required: true,
            index: true
        },
        status: {
            type: String,
            enum: ['applied', 'shortlisted', 'interviewed', 'selected', 'rejected'],
            default: 'applied',
            index: true
        },
        appliedAt: {
            type: Date,
            default: Date.now
        },
        statusHistory: [{
            status: {
                type: String,
                enum: ['applied', 'shortlisted', 'interviewed', 'selected', 'rejected']
            },
            updatedAt: {
                type: Date,
                default: Date.now
            },
            updatedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            remarks: String
        }],
        resume: {
            type: String
        },
        isEligible: {
            type: Boolean,
            default: true
        },
        eligibilityRemarks: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

// Compound unique index to prevent duplicate applications
applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

// Add initial status to history on creation
applicationSchema.pre('save', function (next) {
    if (this.isNew) {
        this.statusHistory.push({
            status: 'applied',
            updatedAt: this.appliedAt
        });
    }
    next();
});

// Method to update status with history
applicationSchema.methods.updateStatus = function (newStatus, updatedBy, remarks) {
    this.status = newStatus;
    this.statusHistory.push({
        status: newStatus,
        updatedAt: new Date(),
        updatedBy,
        remarks
    });
};

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
