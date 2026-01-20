import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Container,
    Typography,
    Grid,
    Paper,
    Box,
    CircularProgress,
    Alert,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    LinearProgress
} from '@mui/material';
import { AppDispatch, RootState } from '../../../core/store/store';
import { getMyEnrollments, dropCourse } from '../academicSlice';
import { CheckCircle, Pending } from '@mui/icons-material';

const MyCoursesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    const { enrollments, isLoading, isError, message } = useSelector(
        (state: RootState) => state.academic
    );

    useEffect(() => {
        dispatch(getMyEnrollments());
    }, [dispatch]);

    const getStatusChip = (status: string) => {
        switch (status) {
            case 'completed': return <Chip size="small" icon={<CheckCircle />} label="Completed" color="success" />;
            case 'enrolled': return <Chip size="small" icon={<Pending />} label="Enrolled" color="primary" />;
            case 'dropped': return <Chip size="small" label="Dropped" color="error" />;
            default: return <Chip size="small" label={status} />;
        }
    };

    const getGradeColor = (grade: string | null) => {
        if (!grade) return 'default';
        if (grade.startsWith('A')) return 'success.main';
        if (grade.startsWith('B')) return 'primary.main';
        if (grade === 'F') return 'error.main';
        return 'text.primary';
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
                My Courses & Academics
            </Typography>

            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            ) : isError ? (
                <Alert severity="error">{message}</Alert>
            ) : enrollments.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                        You have not enrolled in any courses yet.
                    </Typography>
                </Paper>
            ) : (
                <>
                    {/* Summary View */}
                    <Box display="grid" gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))" gap={3} mb={4}>
                        <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
                            <Typography variant="h6" color="primary">Total Enrolled</Typography>
                            <Typography variant="h3" sx={{ fontWeight: 'bold', my: 2 }}>
                                {enrollments.length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">Courses</Typography>
                        </Paper>
                        <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
                            <Typography variant="h6" color="success.main">Completed</Typography>
                            <Typography variant="h3" sx={{ fontWeight: 'bold', my: 2 }}>
                                {enrollments.filter(e => e.status === 'completed').length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">Courses</Typography>
                        </Paper>
                        <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
                            <Typography variant="h6" color="warning.main">Avg Attendance</Typography>
                            <Typography variant="h3" sx={{ fontWeight: 'bold', my: 2 }}>
                                {Math.round(enrollments.reduce((acc, curr) => acc + (curr.attendance?.percentage || 0), 0) / (enrollments.length || 1))}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">Across all courses</Typography>
                        </Paper>
                    </Box>

                    {/* Detailed Table */}
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                    <TableCell><strong>Course Code</strong></TableCell>
                                    <TableCell><strong>Course Name</strong></TableCell>
                                    <TableCell><strong>Semester</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell><strong>Attendance</strong></TableCell>
                                    <TableCell><strong>Marks (Internal/Total)</strong></TableCell>
                                    <TableCell><strong>Grade</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {enrollments.map((enrollment) => (
                                    <TableRow key={enrollment._id}>
                                        <TableCell>{enrollment.course?.code}</TableCell>
                                        <TableCell>{enrollment.course?.name}</TableCell>
                                        <TableCell>Sem {enrollment.semester}</TableCell>
                                        <TableCell>{getStatusChip(enrollment.status)}</TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={enrollment.attendance?.percentage || 0}
                                                    sx={{ width: 60, height: 8, borderRadius: 1 }}
                                                    color={enrollment.attendance?.percentage < 75 ? 'error' : 'success'}
                                                />
                                                <Typography variant="body2">
                                                    {enrollment.attendance?.percentage}%
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {enrollment.status === 'completed' ? (
                                                `${enrollment.marks?.total}/100`
                                            ) : (
                                                `Tests: ${(enrollment.marks?.internals?.test1 || 0) + (enrollment.marks?.internals?.test2 || 0)}/40`
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Typography sx={{ fontWeight: 'bold', color: getGradeColor(enrollment.grade) }}>
                                                {enrollment.grade || '-'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
        </Container>
    );
};

export default MyCoursesPage;
