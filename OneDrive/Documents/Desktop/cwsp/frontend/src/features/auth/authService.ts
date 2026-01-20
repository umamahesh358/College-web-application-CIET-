import apiClient from '../../core/api/apiClient';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    role: string;
    studentData?: {
        rollNumber: string;
        name: string;
        department: string;
        class: string;
    };
}

class AuthService {
    async login(credentials: LoginCredentials) {
        const response = await apiClient.post('/auth/login', credentials);
        return response.data;
    }

    async register(data: RegisterData) {
        const response = await apiClient.post('/auth/register', data);
        return response.data;
    }

    async logout() {
        const response = await apiClient.post('/auth/logout');
        return response.data;
    }

    async refreshToken(refreshToken: string) {
        const response = await apiClient.post('/auth/refresh', { refreshToken });
        return response.data;
    }

    async getMe() {
        const response = await apiClient.get('/auth/me');
        return response.data;
    }
}

const authService = new AuthService();
export default authService;
