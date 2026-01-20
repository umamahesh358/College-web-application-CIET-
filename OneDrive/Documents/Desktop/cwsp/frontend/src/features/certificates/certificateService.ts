import apiClient from '../../core/api/apiClient';

export interface Certificate {
    _id: string;
    student: {
        _id: string;
        name: string;
        rollNumber: string;
    };
    title: string;
    category: string;
    fileUrl: string;
    filename: string;
    uploadedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    remarks?: string;
    reviewedBy?: string;
    reviewedAt?: string;
}

const uploadCertificate = async (formData: FormData) => {
    const response = await apiClient.post('/certificates/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

const getMyCertificates = async () => {
    const response = await apiClient.get('/certificates/my-certificates');
    return response.data;
};

const getPendingCertificates = async () => {
    const response = await apiClient.get('/certificates/pending');
    return response.data;
};

const updateCertificateStatus = async (id: string, status: 'approved' | 'rejected', remarks?: string) => {
    const response = await apiClient.put(`/certificates/${id}/status`, { status, remarks });
    return response.data;
};

const deleteCertificate = async (id: string) => {
    const response = await apiClient.delete(`/certificates/${id}`);
    return response.data;
};

const certificateService = {
    uploadCertificate,
    getMyCertificates,
    getPendingCertificates,
    updateCertificateStatus,
    deleteCertificate
};

export default certificateService;
