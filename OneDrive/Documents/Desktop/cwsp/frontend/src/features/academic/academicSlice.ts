import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import academicService, { Course, Enrollment } from './academicService';

interface AcademicState {
    courses: Course[];
    enrollments: Enrollment[];
    currentCourse: Course | null;
    isLoading: boolean;
    isError: boolean;
    isSuccess: boolean;
    message: string;
}

const initialState: AcademicState = {
    courses: [],
    enrollments: [],
    currentCourse: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: ''
};

// Get all courses
export const getCourses = createAsyncThunk(
    'academic/getCourses',
    async (filters: any = {}, thunkAPI) => {
        try {
            return await academicService.getCourses(filters);
        } catch (error: any) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Subscribe (Enroll) in a course
export const enrollCourse = createAsyncThunk(
    'academic/enroll',
    async (data: { courseId: string; semester: number; academicYear: string }, thunkAPI) => {
        try {
            return await academicService.enrollCourse(data.courseId, data.semester, data.academicYear);
        } catch (error: any) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get my enrollments
export const getMyEnrollments = createAsyncThunk(
    'academic/getMyEnrollments',
    async (_, thunkAPI) => {
        try {
            return await academicService.getMyEnrollments();
        } catch (error: any) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Drop course
export const dropCourse = createAsyncThunk(
    'academic/drop',
    async (enrollmentId: string, thunkAPI) => {
        try {
            return await academicService.dropCourse(enrollmentId);
        } catch (error: any) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const academicSlice = createSlice({
    name: 'academic',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Courses
            .addCase(getCourses.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getCourses.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.courses = action.payload;
            })
            .addCase(getCourses.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload as string;
            })
            // Enroll Course
            .addCase(enrollCourse.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(enrollCourse.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.enrollments.push(action.payload);
                state.message = 'Enrolled successfully';
            })
            .addCase(enrollCourse.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload as string;
            })
            // Get My Enrollments
            .addCase(getMyEnrollments.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getMyEnrollments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.enrollments = action.payload;
            })
            .addCase(getMyEnrollments.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload as string;
            })
            // Drop Course
            .addCase(dropCourse.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(dropCourse.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.enrollments = state.enrollments.filter(
                    (enrollment) => enrollment._id !== action.payload._id
                );
                state.message = 'Course dropped successfully';
            })
            .addCase(dropCourse.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload as string;
            });
    }
});

export const { reset } = academicSlice.actions;
export default academicSlice.reducer;
