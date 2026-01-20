const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Course code is required'],
        unique: true,
        uppercase: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'Course name is required'],
        trim: true
    },
    credits: {
        type: Number,
        required: [true, 'Credits are required'],
        min: [1, 'Credits must be at least 1'],
        max: [6, 'Credits cannot exceed 6']
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    semester: {
        type: Number,
        required: [true, 'Semester is required'],
        min: 1,
        max: 8
    },
    type: {
        type: String,
        enum: ['core', 'elective', 'lab'],
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    prerequisites: [{
        type: String,
        uppercase: true
    }],
    faculty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for faster queries
courseSchema.index({ department: 1, semester: 1, isActive: 1 });
courseSchema.index({ code: 1 });

module.exports = mongoose.model('Course', courseSchema);
