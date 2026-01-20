import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import placementService, { PlacementDrive, Application } from './placementService';

interface PlacementState {
    drives: PlacementDrive[];
    selectedDrive: PlacementDrive | null;
    applications: Application[];
    loading: boolean;
    error: string | null;
    filters: {
        search: string;
        minPackage: number;
        branch: string;
    };
}

const initialState: PlacementState = {
    drives: [],
    selectedDrive: null,
    applications: [],
    loading: false,
    error: null,
    filters: {
        search: '',
        minPackage: 0,
        branch: ''
    }
};

// Async thunks
export const getDrives = createAsyncThunk(
    'placement/getDrives',
    async (filters: { search?: string; minPackage?: number; branch?: string } | undefined, { rejectWithValue }) => {
        try {
            const drives = await placementService.getDrives(filters);
            return drives;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch drives');
        }
    }
);

export const getDriveDetails = createAsyncThunk(
    'placement/getDriveDetails',
    async (id: string, { rejectWithValue }) => {
        try {
            const drive = await placementService.getDriveDetails(id);
            return drive;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch drive details');
        }
    }
);

export const applyToDrive = createAsyncThunk(
    'placement/applyToDrive',
    async (driveId: string, { rejectWithValue }) => {
        try {
            const application = await placementService.applyToDrive(driveId);
            return application;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to apply to drive');
        }
    }
);

export const getMyApplications = createAsyncThunk(
    'placement/getMyApplications',
    async (_, { rejectWithValue }) => {
        try {
            const applications = await placementService.getMyApplications();
            return applications;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch applications');
        }
    }
);

const placementSlice = createSlice({
    name: 'placement',
    initialState,
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearError: (state) => {
            state.error = null;
        },
        clearSelectedDrive: (state) => {
            state.selectedDrive = null;
        }
    },
    extraReducers: (builder) => {
        // Get Drives
        builder
            .addCase(getDrives.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getDrives.fulfilled, (state, action) => {
                state.loading = false;
                state.drives = action.payload;
            })
            .addCase(getDrives.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Get Drive Details
            .addCase(getDriveDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getDriveDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedDrive = action.payload;
            })
            .addCase(getDriveDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Apply to Drive
            .addCase(applyToDrive.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(applyToDrive.fulfilled, (state, action) => {
                state.loading = false;
                // Update the drive in the list to mark as applied
                const driveId = action.payload.drive;
                const driveIndex = state.drives.findIndex(d => d._id === driveId);
                if (driveIndex !== -1) {
                    state.drives[driveIndex].hasApplied = true;
                    state.drives[driveIndex].canApply = false;
                }
                // Add to applications
                state.applications.unshift(action.payload);
            })
            .addCase(applyToDrive.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Get My Applications
            .addCase(getMyApplications.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getMyApplications.fulfilled, (state, action) => {
                state.loading = false;
                state.applications = action.payload;
            })
            .addCase(getMyApplications.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    }
});

export const { setFilters, clearError, clearSelectedDrive } = placementSlice.actions;
export default placementSlice.reducer;
