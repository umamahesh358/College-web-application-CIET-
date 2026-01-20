import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    CardActionArea,
    Chip,
    LinearProgress,
    Alert
} from '@mui/material';
import {
    School,
    Class
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getAssignedCourses } from '../facultySlice';

const FacultyDashboard: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { assignedCourses, loading, error } = useAppSelector((state) => state.faculty);
    const { user } = useAppSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getAssignedCourses());
    }, [dispatch]);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 4 }}>
            <Container maxWidth="lg">
                <Box sx={{ mb: 5 }}>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Welcome, {user?.email?.split('@')[0] || 'Faculty'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Manage your courses, student attendance, and marks.
                    </Typography>
                </Box>

                {loading && <LinearProgress sx={{ mb: 2 }} />}
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
                    Assigned Courses
                </Typography>

                {/* Class Teacher Section */}
                {(user?.role === 'class_teacher' || user?.role === 'admin') && (
                    <Box sx={{ mb: 4 }}>
                        <Card
                            sx={{
                                bgcolor: '#e3f2fd',
                                border: '1px solid #90caf9',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'scale(1.01)' }
                            }}
                            onClick={() => navigate('/faculty/approvals')}
                        >
                            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box>
                                    <Typography variant="h6" color="primary.main" fontWeight="bold">
                                        Certificate Approvals
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Review and approve pending student certificates.
                                    </Typography>
                                </Box>
                                <School color="primary" sx={{ fontSize: 40 }} />
                            </CardContent>
                        </Card>
                    </Box>
                )}

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 3 }}>
                    {assignedCourses.map((course) => (
                        <Card key={course._id} sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                            <CardActionArea
                                onClick={() => navigate(`/faculty/courses/${course._id}`)}
                                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}
                            >
                                <Box sx={{ p: 2, width: '100%', bgcolor: 'primary.main', color: 'white' }}>
                                    <Typography variant="h6" fontWeight="bold">
                                        {course.code}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        {course.department.code} • Sem {course.semester}
                                    </Typography>
                                </Box>
                                <CardContent sx={{ flexGrow: 1, width: '100%' }}>
                                    <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ height: 60, overflow: 'hidden' }}>
                                        {course.name}
                                    </Typography>

                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <Chip
                                            icon={<Class sx={{ fontSize: 16 }} />}
                                            label={`${course.credits} Credits`}
                                            size="small"
                                            variant="outlined"
                                        />
                                        <Chip
                                            label={course.type.toUpperCase()}
                                            size="small"
                                            color={course.type === 'core' ? 'primary' : 'secondary'}
                                        />
                                    </Box>

                                    <Typography variant="body2" color="text.secondary" noWrap>
                                        Click to manage marks & attendance
                                    </Typography>
                                </CardContent>
                                <Box sx={{ p: 2, pt: 0, width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                                    <School color="action" />
                                </Box>
                            </CardActionArea>
                        </Card>
                    ))}

                    {assignedCourses.length === 0 && !loading && (
                        <Box sx={{ gridColumn: '1 / -1' }}>
                            <Alert severity="info">
                                You are not assigned to any courses for this semester.
                            </Alert>
                        </Box>
                    )}
                </Box>
            </Container>
        </Box>
    );
};

export default FacultyDashboard;
