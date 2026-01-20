const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Department = require('./src/models/Department');
const Class = require('./src/models/Class');
const PlacementDrive = require('./src/models/PlacementDrive');
const Course = require('./src/models/Course');
const Enrollment = require('./src/models/Enrollment');

// Load environment variables
dotenv.config({ path: '.env.development' });

const seedData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/college_portal');
        console.log('✅ MongoDB Connected');

        // Clear existing data
        await User.deleteMany({});
        await Student.deleteMany({});
        await Department.deleteMany({});
        await Class.deleteMany({});
        await PlacementDrive.deleteMany({});
        await Course.deleteMany({});
        await Enrollment.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create Departments
        const cse = await Department.create({
            name: 'Computer Science and Engineering',
            code: 'CSE',
            description: 'Department of Computer Science and Engineering'
        });

        const ece = await Department.create({
            name: 'Electronics and Communication Engineering',
            code: 'ECE',
            description: 'Department of Electronics and Communication Engineering'
        });

        const eee = await Department.create({
            name: 'Electrical and Electronics Engineering',
            code: 'EEE',
            description: 'Department of Electrical and Electronics Engineering'
        });

        const mech = await Department.create({
            name: 'Mechanical Engineering',
            code: 'MECH',
            description: 'Department of Mechanical Engineering'
        });

        console.log('✅ Created departments');

        // Create Classes
        const cseClass1 = await Class.create({
            name: 'CSE - Section A',
            department: cse._id,
            section: 'A',
            semester: 6,
            academicYear: '2023-24'
        });

        const cseClass2 = await Class.create({
            name: 'CSE - Section B',
            department: cse._id,
            section: 'B',
            semester: 6,
            academicYear: '2023-24'
        });

        const eceClass1 = await Class.create({
            name: 'ECE - Section A',
            department: ece._id,
            section: 'A',
            semester: 6,
            academicYear: '2023-24'
        });

        console.log('✅ Created classes');

        // Create Students - PASSWORD IS ROLL NUMBER
        const students = [
            {
                email: 'student1@college.edu',
                rollNumber: 'Y23CSE001',
                name: 'Rahul Kumar',
                department: cse._id,
                class: cseClass1._id,
                cgpa: 8.5,
                backlogs: 0,
                semester: 6,
                placementStatus: 'eligible',
                skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
                githubUrl: 'https://github.com/rahulkumar'
            },
            {
                email: 'student2@college.edu',
                rollNumber: 'Y23CSE002',
                name: 'Priya Sharma',
                department: cse._id,
                class: cseClass1._id,
                cgpa: 9.2,
                backlogs: 0,
                semester: 6,
                placementStatus: 'placed',
                skills: ['Python', 'Machine Learning', 'TensorFlow', 'Data Science'],
                githubUrl: 'https://github.com/priyasharma',
                linkedinUrl: 'https://linkedin.com/in/priyasharma'
            },
            {
                email: 'student3@college.edu',
                rollNumber: 'Y23CSE003',
                name: 'Amit Patel',
                department: cse._id,
                class: cseClass2._id,
                cgpa: 7.8,
                backlogs: 1,
                semester: 6,
                placementStatus: 'eligible',
                skills: ['Java', 'Spring Boot', 'MySQL', 'AWS']
            },
            {
                email: 'student4@college.edu',
                rollNumber: 'Y23ECE001',
                name: 'Sneha Reddy',
                department: ece._id,
                class: eceClass1._id,
                cgpa: 8.9,
                backlogs: 0,
                semester: 6,
                placementStatus: 'eligible',
                skills: ['VLSI Design', 'Embedded Systems', 'C++', 'Python'],
                linkedinUrl: 'https://linkedin.com/in/snehareddy'
            },
            {
                email: 'student5@college.edu',
                rollNumber: 'Y23CSE004',
                name: 'Vikram Singh',
                department: cse._id,
                class: cseClass2._id,
                cgpa: 8.3,
                backlogs: 0,
                semester: 6,
                placementStatus: 'applied',
                skills: ['React Native', 'Flutter', 'Firebase', 'UI/UX'],
                githubUrl: 'https://github.com/vikramsingh'
            }
        ];


        console.log('👤 Creating student users...');
        const createdStudents = [];

        for (const studentData of students) {
            // Create user account - PASSWORD IS ROLL NUMBER
            const user = await User.create({
                email: studentData.email,
                password: studentData.rollNumber, // Password = Roll Number!
                role: 'student'
            });

            // Create student profile
            const student = await Student.create({
                userId: user._id,
                rollNumber: studentData.rollNumber,
                name: studentData.name,
                department: studentData.department,
                class: studentData.class,
                cgpa: studentData.cgpa,
                backlogs: studentData.backlogs,
                semester: studentData.semester,
                placementStatus: studentData.placementStatus,
                skills: studentData.skills || [],
                githubUrl: studentData.githubUrl || '',
                linkedinUrl: studentData.linkedinUrl || ''
            });

            createdStudents.push(student);
            console.log(`✅ Created: ${studentData.rollNumber} - ${studentData.name}`);
        }

        // Create Admin user
        await User.create({
            email: 'admin@college.edu',
            password: 'admin123',
            role: 'admin'
        });
        console.log('✅ Created admin user');

        // Create HOD user
        const hodUser = await User.create({
            email: 'hod.cse@college.edu',
            password: 'hod123',
            role: 'hod'
        });

        // Create Teacher Users
        const teacher1 = await User.create({
            email: 'teacher1@college.edu',
            password: 'password123',
            role: 'teacher'
        });

        const teacher2 = await User.create({
            email: 'teacher2@college.edu',
            password: 'password123',
            role: 'teacher'
        });

        // Create Class Teacher
        const classTeacher1 = await User.create({
            email: 'classteacher1@college.edu',
            password: 'password123',
            role: 'class_teacher' // Special role for approval
        });

        console.log('✅ Created faculty users');

        // Assign Class Teacher to CSE Section A
        cseClass1.classTeacher = classTeacher1._id;
        await cseClass1.save();
        console.log('✅ Assigned class teacher to CSE - Section A');

        // Update CSE department with HOD
        cse.hod = hodUser._id;
        await cse.save();
        console.log('✅ Created HOD user');

        // Create Placement Drives
        const adminUser = await User.findOne({ email: 'admin@college.edu' });

        const drives = [
            {
                companyName: 'Google',
                companyLogo: 'https://logo.clearbit.com/google.com',
                jobRole: 'Software Engineer',
                jobDescription: 'Work on cutting-edge technology and solve complex problems at scale.',
                package: { min: 20, max: 25, currency: 'LPA' },
                eligibility: {
                    minCGPA: 8.0,
                    maxBacklogs: 0,
                    allowedBranches: ['CSE', 'ECE'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
                driveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                venue: 'Virtual',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'Microsoft',
                companyLogo: 'https://logo.clearbit.com/microsoft.com',
                jobRole: 'Software Development Engineer',
                jobDescription: 'Join Microsoft and build products used by billions worldwide.',
                package: { min: 18, max: 22, currency: 'LPA' },
                eligibility: {
                    minCGPA: 7.5,
                    maxBacklogs: 0,
                    allowedBranches: ['CSE', 'ECE', 'EEE'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
                venue: 'Campus',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'Amazon',
                companyLogo: 'https://logo.clearbit.com/amazon.com',
                jobRole: 'SDE Intern',
                jobDescription: 'Summer internship opportunity with potential for full-time conversion.',
                package: { min: 12, max: 15, currency: 'LPA' },
                eligibility: {
                    minCGPA: 7.0,
                    maxBacklogs: 1,
                    allowedBranches: ['CSE'],
                    allowedBatches: ['2024', '2025']
                },
                applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
                venue: 'Hybrid',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'Infosys',
                companyLogo: 'https://logo.clearbit.com/infosys.com',
                jobRole: 'System Engineer',
                jobDescription: 'Join Infosys and work on diverse projects across industries.',
                package: { min: 4, max: 6, currency: 'LPA' },
                eligibility: {
                    minCGPA: 6.5,
                    maxBacklogs: 2,
                    allowedBranches: ['CSE', 'ECE', 'EEE', 'MECH'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
                venue: 'Campus',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'TCS',
                companyLogo: 'https://logo.clearbit.com/tcs.com',
                jobRole: 'Assistant System Engineer',
                jobDescription: 'Begin your career with India\'s largest IT services company.',
                package: { min: 3.5, max: 4.5, currency: 'LPA' },
                eligibility: {
                    minCGPA: 6.0,
                    maxBacklogs: 3,
                    allowedBranches: ['CSE', 'ECE', 'EEE', 'MECH'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
                venue: 'Campus',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'Wipro',
                companyLogo: 'https://logo.clearbit.com/wipro.com',
                jobRole: 'Project Engineer',
                jobDescription: 'Opportunity to work on global projects at Wipro.',
                package: { min: 3.8, max: 5, currency: 'LPA' },
                eligibility: {
                    minCGPA: 6.0,
                    maxBacklogs: 2,
                    allowedBranches: ['CSE', 'ECE', 'EEE'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 33 * 24 * 60 * 60 * 1000),
                venue: 'Virtual',
                status: 'active',
                createdBy: adminUser._id
            },
            {
                companyName: 'Cognizant',
                companyLogo: 'https://logo.clearbit.com/cognizant.com',
                jobRole: 'Programmer Analyst',
                jobDescription: 'Join Cognizant and transform the way the world works.',
                package: { min: 4.5, max: 6, currency: 'LPA' },
                eligibility: {
                    minCGPA: 6.5,
                    maxBacklogs: 1,
                    allowedBranches: ['CSE', 'ECE'],
                    allowedBatches: ['2024']
                },
                applicationDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
                driveDate: new Date(Date.now() + 27 * 24 * 60 * 60 * 1000),
                venue: 'Campus',
                status: 'active',
                createdBy: adminUser._id
            }
        ];

        for (const driveData of drives) {
            await PlacementDrive.create(driveData);
            console.log(`✅ Created drive: ${driveData.companyName} - ${driveData.jobRole}`);
        }

        console.log('✅ Created placement drives');

        // Create Courses
        const courses = [
            // CSE Courses
            { code: 'CS101', name: 'Programming Fundamentals', credits: 4, department: cse._id, semester: 1, type: 'core', faculty: teacher1._id },
            { code: 'CS102', name: 'Data Structures', credits: 4, department: cse._id, semester: 2, type: 'core', faculty: teacher2._id },
            { code: 'CS103', name: 'Database Management Systems', credits: 3, department: cse._id, semester: 3, type: 'core', faculty: teacher1._id },
            { code: 'CS104', name: 'Operating Systems', credits: 4, department: cse._id, semester: 4, type: 'core', faculty: teacher2._id },
            { code: 'CS201', name: 'Web Technologies', credits: 3, department: cse._id, semester: 3, type: 'elective', faculty: teacher1._id },
            { code: 'CS202', name: 'Machine Learning', credits: 3, department: cse._id, semester: 4, type: 'elective', faculty: teacher2._id },
            { code: 'CS301', name: 'Computer Networks', credits: 4, department: cse._id, semester: 5, type: 'core', faculty: teacher1._id },
            { code: 'CS302', name: 'Software Engineering', credits: 3, department: cse._id, semester: 5, type: 'core', faculty: teacher2._id },
            { code: 'CS303', name: 'Artificial Intelligence', credits: 4, department: cse._id, semester: 6, type: 'core', faculty: teacher1._id },
            { code: 'CSL101', name: 'Programming Lab', credits: 2, department: cse._id, semester: 1, type: 'lab', faculty: teacher2._id },
            { code: 'CSL102', name: 'Data Structures Lab', credits: 2, department: cse._id, semester: 2, type: 'lab', faculty: teacher1._id },

            // ECE Courses
            { code: 'EC101', name: 'Circuit Theory', credits: 4, department: ece._id, semester: 1, type: 'core', faculty: teacher2._id },
            { code: 'EC102', name: 'Electronic Devices', credits: 4, department: ece._id, semester: 2, type: 'core', faculty: teacher1._id },
            { code: 'EC103', name: 'Digital Electronics', credits: 3, department: ece._id, semester: 3, type: 'core', faculty: teacher2._id },
            { code: 'EC104', name: 'Signals and Systems', credits: 4, department: ece._id, semester: 4, type: 'core', faculty: teacher1._id },
            { code: 'EC201', name: 'VLSI Design', credits: 3, department: ece._id, semester: 5, type: 'elective', faculty: teacher2._id },
            { code: 'EC202', name: 'Embedded Systems', credits: 3, department: ece._id, semester: 5, type: 'elective', faculty: teacher1._id },
            { code: 'ECL101', name: 'Circuit Lab', credits: 2, department: ece._id, semester: 1, type: 'lab', faculty: teacher2._id },
            { code: 'ECL102', name: 'Electronics Lab', credits: 2, department: ece._id, semester: 2, type: 'lab', faculty: teacher1._id },
            { code: 'MA101', name: 'Engineering Mathematics I', credits: 4, department: cse._id, semester: 1, type: 'core', faculty: teacher2._id }
        ];

        const createdCourses = {};
        for (const courseData of courses) {
            const course = await Course.create(courseData);
            createdCourses[course.code] = course;
        }
        console.log('✅ Created 20 courses');

        // Create Sample Enrollments
        const enrollments = [
            // Student 1 enrollments
            {
                student: createdStudents[0]._id, course: createdCourses['CS101']._id, semester: 1, academicYear: '2023-24', status: 'completed',
                attendance: { totalClasses: 45, attendedClasses: 43 },
                marks: { internals: { test1: 18, test2: 19, assignments: 9 }, external: 45 }, credits: 4
            },
            {
                student: createdStudents[0]._id, course: createdCourses['CS103']._id, semester: 3, academicYear: '2024-25', status: 'enrolled',
                attendance: { totalClasses: 30, attendedClasses: 28 }, marks: { internals: { test1: 17, test2: 18, assignments: 9 }, external: null }, credits: 3
            },
            // Student 2 enrollments
            {
                student: createdStudents[1]._id, course: createdCourses['CS101']._id, semester: 1, academicYear: '2023-24', status: 'completed',
                attendance: { totalClasses: 45, attendedClasses: 40 }, marks: { internals: { test1: 15, test2: 16, assignments: 8 }, external: 38 }, credits: 4
            },
            {
                student: createdStudents[1]._id, course: createdCourses['CS102']._id, semester: 2, academicYear: '2024-25', status: 'enrolled',
                attendance: { totalClasses: 25, attendedClasses: 22 }, marks: { internals: { test1: 14, test2: 15, assignments: 7 }, external: null }, credits: 4
            },
            // Student 4 (ECE)
            {
                student: createdStudents[3]._id, course: createdCourses['EC101']._id, semester: 1, academicYear: '2024-25', status: 'enrolled',
                attendance: { totalClasses: 20, attendedClasses: 19 }, marks: { internals: { test1: 17, test2: null, assignments: null }, external: null }, credits: 4
            }
        ];

        for (const enrollData of enrollments) {
            const enrollment = await Enrollment.create(enrollData);
            // Calculate attendance percentage
            enrollment.calculateAttendancePercentage();
            // Calculate grade for completed courses
            if (enrollData.marks.external !== null) {
                enrollment.calculateGrade();
            }
            await enrollment.save();
        }
        console.log('✅ Created sample enrollments');

        console.log('\n🎉 Sample data created successfully!\n');
        console.log('📝 Login Credentials:');
        console.log('═══════════════════════════════════════');
        console.log('Students (Password = Roll Number):');
        console.log('  • student1@college.edu / Y23CSE001');
        console.log('  • student2@college.edu / Y23CSE002');
        console.log('  • student3@college.edu / Y23CSE003');
        console.log('  • student4@college.edu / Y23ECE001');
        console.log('  • student5@college.edu / Y23CSE004');
        console.log('\nAdmin:');
        console.log('  • admin@college.edu / admin123');
        console.log('\nHOD:');
        console.log('  • hod.cse@college.edu / hod123');
        console.log('\nTeachers:');
        console.log('  • teacher1@college.edu / password123 (Faculty)');
        console.log('  • classteacher1@college.edu / password123 (Class Teacher)');
        console.log('  • admin@college.edu / admin123 (Admin)');
        console.log('═══════════════════════════════════════\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
