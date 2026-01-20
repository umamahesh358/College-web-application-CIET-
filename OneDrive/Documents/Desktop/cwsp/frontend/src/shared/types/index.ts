export type UserRole =
    | 'admin'
    | 'hod'
    | 'teacher'
    | 'class_teacher'
    | 'exam_cell'
    | 'placement_cell'
    | 'student';

export interface User {
    _id: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Student {
    _id: string;
    userId: string;
    rollNumber: string;
    name: string;
    department: string;
    class: string;
    semester: number;
    cgpa: number;
    backlogs: number;
    resume?: {
        url: string;
        uploadedAt: string;
    };
    githubUrl?: string;
    linkedinUrl?: string;
    hobbies: string[];
    skills: string[];
    profileComplete: boolean;
}

export interface Certificate {
    _id: string;
    student: string;
    title: string;
    category: string;
    fileUrl: string;
    uploadedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    reviewedBy?: string;
    reviewedAt?: string;
    remarks?: string;
}

export interface Company {
    _id: string;
    companyName: string;
    jobRole: string;
    description: string;
    requiredSkills: string[];
    eligibleBranches: string[];
    minimumCGPA: number;
    allowedBacklogs: number;
    applicationDeadline: string;
    isActive: boolean;
    createdBy: string;
}

export interface Application {
    _id: string;
    student: string;
    company: string;
    status: 'applied' | 'shortlisted' | 'interview_scheduled' | 'selected' | 'rejected' | 'offer_released';
    appliedAt: string;
    statusHistory: Array<{
        status: string;
        updatedBy: string;
        updatedAt: string;
        remarks?: string;
    }>;
}

export interface APIResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    errors?: any[];
    timestamp: string;
}

export interface PaginatedResponse<T = any> extends APIResponse<T> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}
