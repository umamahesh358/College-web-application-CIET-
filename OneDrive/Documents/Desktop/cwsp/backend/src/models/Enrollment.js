const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    semester: {
        type: Number,
        required: true,
        min: 1,
        max: 8
    },
    academicYear: {
        type: String,
        required: true
    },
    enrolledAt: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['enrolled', 'dropped', 'completed'],
        default: 'enrolled'
    },
    attendance: {
        totalClasses: {
            type: Number,
            default: 0,
            min: 0
        },
        attendedClasses: {
            type: Number,
            default: 0,
            min: 0
        },
        percentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        }
    },
    marks: {
        internals: {
            test1: {
                type: Number,
                min: 0,
                max: 20,
                default: null
            },
            test2: {
                type: Number,
                min: 0,
                max: 20,
                default: null
            },
            assignments: {
                type: Number,
                min: 0,
                max: 10,
                default: null
            }
        },
        external: {
            type: Number,
            min: 0,
            max: 50,
            default: null
        },
        total: {
            type: Number,
            min: 0,
            max: 100,
            default: null
        }
    },
    grade: {
        type: String,
        enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', null],
        default: null
    },
    credits: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Compound index to prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1, semester: 1, academicYear: 1 }, { unique: true });

// Calculate total marks and grade
enrollmentSchema.methods.calculateGrade = function () {
    const { test1, test2, assignments } = this.marks.internals;
    const external = this.marks.external;

    // Calculate total only if all marks are entered
    if (test1 !== null && test2 !== null && assignments !== null && external !== null) {
        this.marks.total = test1 + test2 + assignments + external;

        // Grade calculation based on total marks
        if (this.marks.total >= 90) this.grade = 'A+';
        else if (this.marks.total >= 80) this.grade = 'A';
        else if (this.marks.total >= 70) this.grade = 'B+';
        else if (this.marks.total >= 60) this.grade = 'B';
        else if (this.marks.total >= 50) this.grade = 'C+';
        else if (this.marks.total >= 40) this.grade = 'C';
        else if (this.marks.total >= 35) this.grade = 'D';
        else this.grade = 'F';
    }
};

// Calculate attendance percentage
enrollmentSchema.methods.calculateAttendancePercentage = function () {
    if (this.attendance.totalClasses > 0) {
        this.attendance.percentage = Math.round(
            (this.attendance.attendedClasses / this.attendance.totalClasses) * 100
        );
    }
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);
