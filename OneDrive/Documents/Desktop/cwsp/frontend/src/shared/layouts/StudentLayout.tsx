import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useRedux';
import { logout } from '../../features/auth/authSlice';

const StudentLayout = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/student/dashboard')}>
                        Student Portal
                    </Typography>
                    <Button color="inherit" onClick={() => navigate('/student/dashboard')}>Dashboard</Button>
                    <Button color="inherit" onClick={() => navigate('/student/courses')}>Courses</Button>
                    <Button color="inherit" onClick={() => navigate('/student/placements')}>Placements</Button>
                    <Button color="inherit" onClick={() => navigate('/student/certificates')}>Certificates</Button>
                    <Button color="inherit" onClick={handleLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Outlet />
            </Container>
        </Box>
    );
};

export default StudentLayout;
