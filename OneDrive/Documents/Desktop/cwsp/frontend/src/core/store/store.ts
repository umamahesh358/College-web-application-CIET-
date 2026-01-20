import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../features/auth/authSlice';
import studentReducer from '../../features/student/studentSlice';
import placementReducer from '../../features/placements/placementSlice';
import academicReducer from '../../features/academic/academicSlice';
import facultyReducer from '../../features/faculty/facultySlice';
import certificateReducer from '../../features/certificates/certificateSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        student: studentReducer,
        placement: placementReducer,
        academic: academicReducer,
        faculty: facultyReducer,
        certificates: certificateReducer
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
