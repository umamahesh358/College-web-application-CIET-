import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import studentService, { StudentProfile, UpdateProfileData } from './studentService';

interface StudentState {
    profile: StudentProfile | null;
    profileCompletion: number;
    loading: boolean;
    error: string | null;
    uploadProgress: number;
}

const initialState: StudentState = {
    profile: null,
    profileCompletion: 0,
    loading: false,
    error: null,
    uploadProgress: 0
};

// Async thunks
export const getProfile = createAsyncThunk(
    'student/getProfile',
    async (_, { rejectWithValue }) => {
        try {
            const response = await studentService.getProfile();
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
        }
    }
);

export const updateProfile = createAsyncThunk(
    'student/updateProfile',
    async (data: UpdateProfileData, { rejectWithValue }) => {
        try {
            const response = await studentService.updateProfile(data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
        }
    }
);

export const uploadResume = createAsyncThunk(
    'student/uploadResume',
    async (file: File, { rejectWithValue }) => {
        try {
            const response = await studentService.uploadResume(file);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to upload resume');
        }
    }
);

export const uploadPhoto = createAsyncThunk(
    'student/uploadPhoto',
    async (file: File, { rejectWithValue }) => {
        try {
            const response = await studentService.uploadPhoto(file);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to upload photo');
        }
    }
);

export const deleteResume = createAsyncThunk(
    'student/deleteResume',
    async (_, { rejectWithValue }) => {
        try {
            const response = await studentService.deleteResume();
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete resume');
        }
    }
);

export const deletePhoto = createAsyncThunk(
    'student/deletePhoto',
    async (_, { rejectWithValue }) => {
        try {
            const response = await studentService.deletePhoto();
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete photo');
        }
    }
);

const studentSlice = createSlice({
    name: 'student',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        // Get Profile
        builder
            .addCase(getProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload.student;
                state.profileCompletion = action.payload.profileCompletion;
            })
            .addCase(getProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Update Profile
            .addCase(updateProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload.student;
                state.profileCompletion = action.payload.profileCompletion;
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Upload Resume
            .addCase(uploadResume.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadResume.fulfilled, (state, action) => {
                state.loading = false;
                if (state.profile) {
                    state.profile.resume = action.payload.resume;
                }
                state.profileCompletion = action.payload.profileCompletion;
            })
            .addCase(uploadResume.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Upload Photo
            .addCase(uploadPhoto.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadPhoto.fulfilled, (state, action) => {
                state.loading = false;
                if (state.profile) {
                    state.profile.profilePhoto = action.payload.profilePhoto;
                }
                state.profileCompletion = action.payload.profileCompletion;
            })
            .addCase(uploadPhoto.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Delete Resume
            .addCase(deleteResume.fulfilled, (state, action) => {
                if (state.profile) {
                    state.profile.resume = undefined;
                }
                state.profileCompletion = action.payload.profileCompletion;
            })

            // Delete Photo
            .addCase(deletePhoto.fulfilled, (state, action) => {
                if (state.profile) {
                    state.profile.profilePhoto = undefined;
                }
                state.profileCompletion = action.payload.profileCompletion;
            });
    }
});

export const { clearError } = studentSlice.actions;
export default studentSlice.reducer;
