import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { logout } from '../../features/auth/authSlice';

const FacultyLayout = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static" color="secondary">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/faculty/dashboard')}>
                        Faculty Portal
                    </Typography>
                    <Button color="inherit" onClick={() => navigate('/faculty/dashboard')}>Dashboard</Button>
                    {user?.role === 'class_teacher' && (
                        <Button color="inherit" onClick={() => navigate('/faculty/approvals')}>Approvals</Button>
                    )}
                    <Button color="inherit" onClick={handleLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Outlet />
            </Container>
        </Box>
    );
};

export default FacultyLayout;
