import React, { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Paper,
    Typography,
    Card,
    CardContent,
    Avatar,
    Button,
    LinearProgress,
    Chip,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    Divider
} from '@mui/material';
import {
    School,
    WorkOutline,
    EmojiEvents,
    AccountCircle
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../../shared/hooks/useRedux';
import { logout } from '../../auth/authSlice';
import { getProfile } from '../studentSlice';
import { getDrives } from '../../placements/placementSlice';
import { useNavigate } from 'react-router-dom';
import ProfileEditDialog from './ProfileEditDialog';
import ResumeUpload from './ResumeUpload';
import PhotoUpload from './PhotoUpload';

const StudentDashboard: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const authState = useAppSelector((state) => state.auth);
    const studentState = useAppSelector((state) => state.student);

    const { student: authStudent } = authState || {};
    const { profile, profileCompletion, loading } = studentState || {};

    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
    const [photoDialogOpen, setPhotoDialogOpen] = useState(false);

    useEffect(() => {
        dispatch(getProfile());
    }, [dispatch]);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    if (loading && !profile) {
        return (
            <Box sx={{ width: '100%', mt: 4 }}>
                <LinearProgress />
            </Box>
        );
    }

    const stats = {
        cgpa: profile?.cgpa || 0,
        backlogs: profile?.backlogs || 0,
        placementStatus: profile?.placementStatus || 'not_eligible',
        profileCompletion: profileCompletion || 0,
        certificatesCount: 0,
        applicationsCount: 0,
        eligibleDrivesCount: 0
    };

    const photoUrl = profile?.profilePhoto?.url
        ? `http://localhost:5000${profile.profilePhoto.url}`
        : undefined;

    // Safely get department name
    const getDepartmentName = () => {
        if (profile?.department) {
            return typeof profile.department === 'string'
                ? profile.department
                : profile.department.name || profile.department.code || 'N/A';
        }
        if (authStudent?.department) {
            return typeof authStudent.department === 'string'
                ? authStudent.department
                : 'N/A';
        }
        return 'N/A';
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 4 }}>
            <Container maxWidth="lg">
                {/* Header */}
                <Paper sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                            src={photoUrl}
                            sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}
                        >
                            {!photoUrl && <AccountCircle sx={{ fontSize: 64 }} />}
                        </Avatar>
                        <Box>
                            <Typography variant="h4">
                                Welcome, {profile?.name || authStudent?.name || 'Student'}!
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {authStudent?.rollNumber || profile?.rollNumber || 'N/A'} • {getDepartmentName()}
                            </Typography>
                        </Box>
                    </Box>
                    <Button variant="outlined" onClick={handleLogout}>
                        Logout
                    </Button>
                </Paper>

                {/* Profile Completion */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Profile Completion
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                            <LinearProgress
                                variant="determinate"
                                value={stats.profileCompletion}
                                sx={{ height: 10, borderRadius: 5 }}
                            />
                        </Box>
                        <Typography variant="h6" color="primary">
                            {stats.profileCompletion}%
                        </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Complete your profile to increase visibility to recruiters
                    </Typography>
                </Paper>

                {/* Stats Cards */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                    gap: 3,
                    mb: 3
                }}>
                    {/* CGPA Card */}
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <School color="primary" />
                                <Typography variant="body2" color="text.secondary">
                                    CGPA
                                </Typography>
                            </Box>
                            <Typography variant="h3" color="primary">
                                {stats.cgpa.toFixed(2)}
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* Backlogs Card */}
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <WorkOutline color="warning" />
                                <Typography variant="body2" color="text.secondary">
                                    Backlogs
                                </Typography>
                            </Box>
                            <Typography variant="h3" color={stats.backlogs > 0 ? 'error' : 'success.main'}>
                                {stats.backlogs}
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* Placement Status */}
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <EmojiEvents color="success" />
                                <Typography variant="body2" color="text.secondary">
                                    Placement
                                </Typography>
                            </Box>
                            <Chip
                                label={stats.placementStatus.replace('_', ' ').toUpperCase()}
                                color={stats.placementStatus === 'placed' ? 'success' : 'default'}
                                sx={{ mt: 1 }}
                            />
                        </CardContent>
                    </Card>

                    {/* Applications */}
                    <Card>
                        <CardContent>
                            <Typography variant="body2" color="text.secondary">
                                Applications
                            </Typography>
                            <Typography variant="h3">
                                {stats.applicationsCount}
                            </Typography>
                            <Typography variant="body2" color="primary">
                                {stats.eligibleDrivesCount} drives available
                            </Typography>
                        </CardContent>
                    </Card>
                </Box>

                {/* Quick Actions */}
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Quick Actions
                    </Typography>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        sx={{ mt: 2 }}
                    >
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={() => setEditDialogOpen(true)}
                        >
                            Update Profile
                        </Button>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={() => navigate('/student/courses')}
                        >
                            Browse Courses
                        </Button>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={() => navigate('/student/my-courses')}
                        >
                            My Academics
                        </Button>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={() => navigate('/student/placements')}
                        >
                            View Drives
                        </Button>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={() => navigate('/student/applications')}
                        >
                            My Applications
                        </Button>
                    </Stack>
                </Paper>
            </Container>

            {/* Profile Edit Dialog */}
            <ProfileEditDialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
            />

            {/* Resume Upload Dialog */}
            <Dialog
                open={resumeDialogOpen}
                onClose={() => setResumeDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Manage Resume</DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <ResumeUpload />
                </DialogContent>
            </Dialog>

            {/* Photo Upload Dialog */}
            <Dialog
                open={photoDialogOpen}
                onClose={() => setPhotoDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Update Profile Photo</DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <PhotoUpload />
                </DialogContent>
            </Dialog>
        </Box>
    );
};

export default StudentDashboard;
