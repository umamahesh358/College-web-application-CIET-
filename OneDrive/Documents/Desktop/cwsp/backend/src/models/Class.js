const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Class name is required'],
            trim: true
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true,
            index: true
        },
        section: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },
        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8
        },
        classTeacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        academicYear: {
            type: String,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Unique combination of department, section, and semester
classSchema.index({ department: 1, section: 1, semester: 1, academicYear: 1 }, { unique: true });

const Class = mongoose.model('Class', classSchema);

module.exports = Class;
