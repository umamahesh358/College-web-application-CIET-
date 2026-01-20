import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import certificateService, { Certificate } from './certificateService';

interface CertificateState {
    certificates: Certificate[];
    pendingCertificates: Certificate[];
    loading: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: CertificateState = {
    certificates: [],
    pendingCertificates: [],
    loading: false,
    error: null,
    successMessage: null
};

// Async Thunks
export const uploadCertificate = createAsyncThunk(
    'certificates/upload',
    async (formData: FormData, { rejectWithValue }) => {
        try {
            return await certificateService.uploadCertificate(formData);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to upload certificate');
        }
    }
);

export const getMyCertificates = createAsyncThunk(
    'certificates/getMyCertificates',
    async (_, { rejectWithValue }) => {
        try {
            return await certificateService.getMyCertificates();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch certificates');
        }
    }
);

export const getPendingCertificates = createAsyncThunk(
    'certificates/getPendingCertificates',
    async (_, { rejectWithValue }) => {
        try {
            return await certificateService.getPendingCertificates();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch pending certificates');
        }
    }
);

export const updateCertificateStatus = createAsyncThunk(
    'certificates/updateStatus',
    async ({ id, status, remarks }: { id: string; status: 'approved' | 'rejected'; remarks?: string }, { rejectWithValue }) => {
        try {
            return await certificateService.updateCertificateStatus(id, status, remarks);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update certificate status');
        }
    }
);

export const deleteCertificate = createAsyncThunk(
    'certificates/delete',
    async (id: string, { rejectWithValue }) => {
        try {
            await certificateService.deleteCertificate(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete certificate');
        }
    }
);

const certificateSlice = createSlice({
    name: 'certificates',
    initialState,
    reducers: {
        clearMessages: (state) => {
            state.successMessage = null;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Upload
            .addCase(uploadCertificate.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadCertificate.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = 'Certificate uploaded successfully';
                state.certificates.unshift(action.payload);
            })
            .addCase(uploadCertificate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Get My Certificates
            .addCase(getMyCertificates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getMyCertificates.fulfilled, (state, action) => {
                state.loading = false;
                state.certificates = action.payload;
            })
            .addCase(getMyCertificates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Get Pending Certificates
            .addCase(getPendingCertificates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPendingCertificates.fulfilled, (state, action) => {
                state.loading = false;
                state.pendingCertificates = action.payload;
            })
            .addCase(getPendingCertificates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Update Status
            .addCase(updateCertificateStatus.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateCertificateStatus.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = `Certificate ${action.payload.status} successfully`;
                state.pendingCertificates = state.pendingCertificates.filter(c => c._id !== action.payload._id);
            })
            .addCase(updateCertificateStatus.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Delete
            .addCase(deleteCertificate.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = 'Certificate deleted successfully';
                state.certificates = state.certificates.filter(c => c._id !== action.payload);
            });
    }
});

export const { clearMessages } = certificateSlice.actions;
export default certificateSlice.reducer;
