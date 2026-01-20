import apiClient from '../../core/api/apiClient';

export interface PlacementDrive {
    _id: string;
    companyName: string;
    companyLogo?: string;
    jobRole: string;
    jobDescription?: string;
    package: {
        min: number;
        max: number;
        currency: string;
    };
    eligibility: {
        minCGPA: number;
        maxBacklogs: number;
        allowedBranches: string[];
        allowedBatches: string[];
    };
    applicationDeadline: Date;
    driveDate?: Date;
    venue?: string;
    applicationCount: number;
    maxApplications?: number;
    status: string;
    isEligible?: boolean;
    eligibilityReasons?: string[];
    hasApplied?: boolean;
    canApply?: boolean;
}

export interface Application {
    _id: string;
    student: any;
    drive: PlacementDrive;
    status: 'applied' | 'shortlisted' | 'interviewed' | 'selected' | 'rejected';
    appliedAt: Date;
    statusHistory: any[];
    isEligible: boolean;
}

class PlacementService {
    async getDrives(filters?: { search?: string; minPackage?: number; branch?: string }) {
        const params = new URLSearchParams();
        if (filters?.search) params.append('search', filters.search);
        if (filters?.minPackage) params.append('minPackage', filters.minPackage.toString());
        if (filters?.branch) params.append('branch', filters.branch);

        const response = await apiClient.get(`/placement-drives?${params.toString()}`);
        return response.data;
    }

    async getDriveDetails(id: string) {
        const response = await apiClient.get(`/placement-drives/${id}`);
        return response.data;
    }

    async applyToDrive(driveId: string) {
        const response = await apiClient.post('/applications/apply', { driveId });
        return response.data;
    }

    async getMyApplications() {
        const response = await apiClient.get('/applications/my-applications');
        return response.data;
    }

    async checkApplication(driveId: string) {
        const response = await apiClient.get(`/applications/drive/${driveId}`);
        return response.data;
    }
}

const placementService = new PlacementService();
export default placementService;
