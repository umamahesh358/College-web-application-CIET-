import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, Student } from '../../shared/types';

interface AuthState {
    user: User | null;
    student: Student | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    student: null,
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    isAuthenticated: !!localStorage.getItem('accessToken'),
    loading: false,
    error: null
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart(state) {
            state.loading = true;
            state.error = null;
        },
        loginSuccess(state, action: PayloadAction<{ user: User; student?: Student; accessToken: string; refreshToken: string }>) {
            state.user = action.payload.user;
            state.student = action.payload.student || null;
            state.accessToken = action.payload.accessToken;
            state.refreshToken = action.payload.refreshToken;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;

            // Store in localStorage
            localStorage.setItem('accessToken', action.payload.accessToken);
            localStorage.setItem('refreshToken', action.payload.refreshToken);
        },
        loginFailure(state, action: PayloadAction<string>) {
            state.loading = false;
            state.error = action.payload;
            state.isAuthenticated = false;
        },
        logout(state) {
            state.user = null;
            state.student = null;
            state.accessToken = null;
            state.refreshToken = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;

            // Clear localStorage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
        },
        setUser(state, action: PayloadAction<{ user: User; student?: Student }>) {
            state.user = action.payload.user;
            state.student = action.payload.student || null;
        },
        clearError(state) {
            state.error = null;
        }
    }
});

export const {
    loginStart,
    loginSuccess,
    loginFailure,
    logout,
    setUser,
    clearError
} = authSlice.actions;

export default authSlice.reducer;
