import apiClient from '../../core/api/apiClient';

export interface StudentProfile {
    _id: string;
    userId: string;
    rollNumber: string;
    name: string;
    department: {
        _id: string;
        name: string;
        code: string;
    };
    class: {
        _id: string;
        name: string;
        section: string;
        semester: number;
    };
    cgpa: number;
    backlogs: number;
    semester: number;
    placementStatus: string;
    skills: string[];
    githubUrl?: string;
    linkedinUrl?: string;
    hobbies?: string[];
    resume?: {
        url: string;
        filename: string;
        uploadedAt: Date;
    };
    profilePhoto?: {
        url: string;
        filename: string;
    };
}

export interface UpdateProfileData {
    name?: string;
    githubUrl?: string;
    linkedinUrl?: string;
    hobbies?: string[];
    skills?: string[];
}

class StudentService {
    async getProfile() {
        const response = await apiClient.get('/students/profile');
        // Return the nested data object
        return response.data.data;
    }

    async updateProfile(data: UpdateProfileData) {
        const response = await apiClient.put('/students/profile', data);
        return response.data.data;
    }

    async getDashboard() {
        const response = await apiClient.get('/students/dashboard');
        return response.data.data;
    }

    async uploadResume(file: File) {
        const formData = new FormData();
        formData.append('resume', file);

        const response = await apiClient.post('/students/upload-resume', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data.data;
    }

    async uploadPhoto(file: File) {
        const formData = new FormData();
        formData.append('photo', file);

        const response = await apiClient.post('/students/upload-photo', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data.data;
    }

    async deleteResume() {
        const response = await apiClient.delete('/students/resume');
        return response.data.data;
    }

    async deletePhoto() {
        const response = await apiClient.delete('/students/photo');
        return response.data.data;
    }
}

const studentService = new StudentService();
export default studentService;
