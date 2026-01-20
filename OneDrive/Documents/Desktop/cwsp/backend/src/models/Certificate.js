const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: true,
            index: true
        },
        title: {
            type: String,
            required: [true, 'Certificate title is required'],
            trim: true
        },
        category: {
            type: String,
            required: true,
            enum: ['Academic', 'Co-curricular', 'Extra-curricular', 'Sports', 'Internship', 'Workshop', 'Other'],
            default: 'Other'
        },
        fileUrl: {
            type: String,
            required: true
        },
        filename: {
            type: String
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
            index: true
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reviewedAt: {
            type: Date
        },
        remarks: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

const Certificate = mongoose.model('Certificate', certificateSchema);

module.exports = Certificate;
