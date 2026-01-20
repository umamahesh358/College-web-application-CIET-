import apiClient from '../../core/api/apiClient';

export interface Course {
    _id: string;
    code: string;
    name: string;
    credits: number;
    department: {
        _id: string;
        name: string;
        code: string;
    };
    semester: number;
    type: 'core' | 'elective' | 'lab';
    description?: string;
    prerequisites: string[];
    faculty?: string;
    isActive: boolean;
    enrollmentCount?: number;
}

export interface Enrollment {
    _id: string;
    student: string;
    course: Course;
    semester: number;
    academicYear: string;
    status: 'enrolled' | 'dropped' | 'completed';
    attendance: {
        totalClasses: number;
        attendedClasses: number;
        percentage: number;
    };
    marks: {
        internals: {
            test1: number | null;
            test2: number | null;
            assignments: number | null;
        };
        external: number | null;
        total: number | null;
    };
    grade: string | null;
    credits: number;
    createdAt: string;
}

// Get all courses with optional filters
const getCourses = async (filters: any) => {
    const response = await apiClient.get('/courses', { params: filters });
    return response.data;
};

// Get course details
const getCourseDetails = async (id: string) => {
    const response = await apiClient.get(`/courses/${id}`);
    return response.data;
};

// Enroll in a course
const enrollCourse = async (courseId: string, semester: number, academicYear: string) => {
    const response = await apiClient.post('/enrollments/enroll', { courseId, semester, academicYear });
    return response.data;
};

// Get my enrollments
const getMyEnrollments = async () => {
    const response = await apiClient.get('/enrollments/my-courses');
    return response.data;
};

// Drop a course
const dropCourse = async (enrollmentId: string) => {
    const response = await apiClient.delete(`/enrollments/${enrollmentId}`);
    return response.data;
};

const academicService = {
    getCourses,
    getCourseDetails,
    enrollCourse,
    getMyEnrollments,
    dropCourse
};

export default academicService;
