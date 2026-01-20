import apiClient from '../../core/api/apiClient';

export interface AssignedCourse {
    _id: string;
    code: string;
    name: string;
    credits: number;
    department: {
        _id: string;
        code: string;
        name: string;
    };
    semester: number;
    type: string;
    description: string;
}

export interface EnrolledStudent {
    _id: string;
    student: {
        _id: string;
        rollNumber: string;
        name: string;
        email: string;
        photoUrl?: string;
        department: {
            code: string;
        };
    };
    course: string;
    semester: number;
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
}

const facultyService = {
    getAssignedCourses: async () => {
        const response = await apiClient.get('/faculty/courses');
        return response.data;
    },

    getCourseStudents: async (courseId: string) => {
        const response = await apiClient.get(`/faculty/courses/${courseId}/students`);
        return response.data;
    },

    updateMarks: async (enrollmentId: string, marks: { internal?: any, external?: number }) => {
        const response = await apiClient.put(`/faculty/enrollments/${enrollmentId}/marks`, marks);
        return response.data;
    },

    updateAttendance: async (enrollmentId: string, data: { totalClasses?: number, attendedClasses?: number }) => {
        const response = await apiClient.put(`/faculty/enrollments/${enrollmentId}/attendance`, data);
        return response.data;
    }
};

export default facultyService;
