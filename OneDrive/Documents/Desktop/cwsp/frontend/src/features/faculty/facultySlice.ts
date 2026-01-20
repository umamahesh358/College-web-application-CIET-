import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import facultyService, { AssignedCourse, EnrolledStudent } from './facultyService';

interface FacultyState {
    assignedCourses: AssignedCourse[];
    selectedCourseStudents: EnrolledStudent[];
    loading: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: FacultyState = {
    assignedCourses: [],
    selectedCourseStudents: [],
    loading: false,
    error: null,
    successMessage: null
};

export const getAssignedCourses = createAsyncThunk(
    'faculty/getAssignedCourses',
    async (_, { rejectWithValue }) => {
        try {
            return await facultyService.getAssignedCourses();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch assigned courses');
        }
    }
);

export const getCourseStudents = createAsyncThunk(
    'faculty/getCourseStudents',
    async (courseId: string, { rejectWithValue }) => {
        try {
            return await facultyService.getCourseStudents(courseId);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch students');
        }
    }
);

export const updateStudentMarks = createAsyncThunk(
    'faculty/updateMarks',
    async ({ enrollmentId, marks }: { enrollmentId: string, marks: { internal?: any, external?: number } }, { rejectWithValue }) => {
        try {
            return await facultyService.updateMarks(enrollmentId, marks);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update marks');
        }
    }
);

export const updateStudentAttendance = createAsyncThunk(
    'faculty/updateAttendance',
    async ({ enrollmentId, data }: { enrollmentId: string, data: { totalClasses?: number, attendedClasses?: number } }, { rejectWithValue }) => {
        try {
            return await facultyService.updateAttendance(enrollmentId, data);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update attendance');
        }
    }
);

const facultySlice = createSlice({
    name: 'faculty',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearSuccess: (state) => {
            state.successMessage = null;
        },
        clearSelectedCourse: (state) => {
            state.selectedCourseStudents = [];
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Assigned Courses
            .addCase(getAssignedCourses.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAssignedCourses.fulfilled, (state, action) => {
                state.loading = false;
                state.assignedCourses = action.payload;
            })
            .addCase(getAssignedCourses.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Get Course Students
            .addCase(getCourseStudents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getCourseStudents.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedCourseStudents = action.payload;
            })
            .addCase(getCourseStudents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Update Marks
            .addCase(updateStudentMarks.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = 'Marks updated successfully';
                // Update the student in the list
                const index = state.selectedCourseStudents.findIndex(s => s._id === action.payload._id);
                if (index !== -1) {
                    state.selectedCourseStudents[index] = action.payload;
                }
            })
            // Update Attendance
            .addCase(updateStudentAttendance.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = 'Attendance updated successfully';
                // Update the student in the list
                const index = state.selectedCourseStudents.findIndex(s => s._id === action.payload._id);
                if (index !== -1) {
                    state.selectedCourseStudents[index] = action.payload;
                }
            });
    }
});

export const { clearError, clearSuccess, clearSelectedCourse } = facultySlice.actions;
export default facultySlice.reducer;
