const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
            index: true
        },
        rollNumber: {
            type: String,
            required: [true, 'Roll number is required'],
            unique: true,
            uppercase: true,
            trim: true,
            index: true
        },
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true,
            index: true
        },
        class: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true
        },
        classTeacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8,
            default: 1
        },
        cgpa: {
            type: Number,
            default: 0,
            min: 0,
            max: 10,
            index: true
        },
        backlogs: {
            type: Number,
            default: 0,
            min: 0,
            index: true
        },
        resume: {
            url: String,
            uploadedAt: Date
        },
        resume: {
            url: String,
            filename: String,
            uploadedAt: Date
        },
        profilePhoto: {
            url: String,
            filename: String
        },
        githubUrl: {
            type: String,
            trim: true,
            match: [/^https?:\/\/(www\.)?github\.com\/.*$/, 'Please provide a valid GitHub URL']
        },
        linkedinUrl: {
            type: String,
            trim: true,
            match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please provide a valid LinkedIn URL']
        },
        hobbies: [String],
        skills: [String],
        profileComplete: {
            type: Boolean,
            default: false
        },
        placementStatus: {
            type: String,
            enum: ['not_eligible', 'eligible', 'applied', 'placed', 'not_placed'],
            default: 'not_eligible',
            index: true
        },
        placedCompany: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Company'
        }
    },
    {
        timestamps: true
    }
);

// Calculate profile completion percentage
studentSchema.methods.calculateProfileCompletion = function () {
    let completed = 0;
    const total = 8;

    if (this.name) completed++;
    if (this.rollNumber) completed++;
    if (this.resume && this.resume.url) completed++;
    if (this.githubUrl) completed++;
    if (this.linkedinUrl) completed++;
    if (this.hobbies && this.hobbies.length > 0) completed++;
    if (this.skills && this.skills.length > 0) completed++;
    if (this.cgpa > 0) completed++;

    const percentage = Math.round((completed / total) * 100);
    this.profileComplete = percentage === 100;

    return percentage;
};

// Index for common queries
studentSchema.index({ department: 1, semester: 1 });
studentSchema.index({ cgpa: -1, backlogs: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
