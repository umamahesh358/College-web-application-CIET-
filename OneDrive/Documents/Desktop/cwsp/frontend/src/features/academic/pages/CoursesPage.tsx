import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Container,
    Grid,
    Typography,
    Box,
    TextField,
    MenuItem,
    Paper,
    InputAdornment,
    CircularProgress,
    Alert
} from '@mui/material';
import {
    Search,
    FilterList
} from '@mui/icons-material';
import { AppDispatch, RootState } from '../../../core/store/store';
import { getCourses, enrollCourse, getMyEnrollments } from '../academicSlice';
import CourseCard from '../components/CourseCard';
// import { toast } from 'react-toastify';

const CoursesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    // Local state for filters
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [semesterFilter, setSemesterFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    const { courses, enrollments, isLoading, isError, message } = useSelector(
        (state: RootState) => state.academic
    );

    useEffect(() => {
        dispatch(getCourses({}));
        dispatch(getMyEnrollments());
    }, [dispatch]);

    const handleEnroll = async (courseId: string) => {
        const course = courses.find(c => c._id === courseId);
        if (!course) return;

        // Current academic year logic (simplified)
        const currentYear = '2025-26';

        try {
            await dispatch(enrollCourse({
                courseId,
                semester: course.semester,
                academicYear: currentYear
            })).unwrap();
            // toast.success(`Successfully enrolled in ${course.code}`);
            alert(`Successfully enrolled in ${course.code}`);
        } catch (error: any) {
            // toast.error(error || 'Failed to enroll');
            alert(error || 'Failed to enroll');
        }
    };

    const isStudentEnrolled = (courseId: string) => {
        return enrollments.some(enrollment => enrollment.course && enrollment.course._id === courseId);
    };

    // Filter courses locally for better UX (or can trigger API call on filter change)
    const filteredCourses = courses.filter(course => {
        const matchesSearch =
            course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.code.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDept = departmentFilter ? course.department?._id === departmentFilter : true;
        const matchesSem = semesterFilter ? course.semester.toString() === semesterFilter : true;
        const matchesType = typeFilter ? course.type === typeFilter : true;

        return matchesSearch && matchesDept && matchesSem && matchesType;
    });

    // Get unique departments for filter
    const departments = Array.from(new Set(courses.map(c => c.department?._id).filter(Boolean))).map(id => {
        return courses.find(c => c.department?._id === id)?.department;
    });

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
                Academic Courses
            </Typography>

            {/* Filters Section */}
            <Paper sx={{ p: 3, mb: 4 }}>
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                    <Box flexGrow={1} minWidth={{ xs: '100%', md: '300px' }}>
                        <TextField
                            fullWidth
                            label="Search Courses"
                            variant="outlined"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>
                    <Box minWidth={{ xs: '45%', md: '150px' }}>
                        <TextField
                            select
                            fullWidth
                            label="Department"
                            value={departmentFilter}
                            onChange={(e) => setDepartmentFilter(e.target.value)}
                        >
                            <MenuItem value="">All Departments</MenuItem>
                            {departments.map((dept: any) => (
                                <MenuItem key={dept._id} value={dept._id}>
                                    {dept.name}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Box>
                    <Box minWidth={{ xs: '45%', md: '150px' }}>
                        <TextField
                            select
                            fullWidth
                            label="Semester"
                            value={semesterFilter}
                            onChange={(e) => setSemesterFilter(e.target.value)}
                        >
                            <MenuItem value="">All</MenuItem>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                <MenuItem key={sem} value={sem.toString()}>
                                    Sem {sem}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Box>
                    <Box minWidth={{ xs: '45%', md: '150px' }}>
                        <TextField
                            select
                            fullWidth
                            label="Type"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <MenuItem value="">All Types</MenuItem>
                            <MenuItem value="core">Core</MenuItem>
                            <MenuItem value="elective">Elective</MenuItem>
                            <MenuItem value="lab">Lab</MenuItem>
                        </TextField>
                    </Box>
                </Box>
            </Paper>

            {/* Content Section */}
            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            ) : isError ? (
                <Alert severity="error">{message}</Alert>
            ) : filteredCourses.length === 0 ? (
                <Box sx={{ textAlign: 'center', mt: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                        No courses found matching your criteria.
                    </Typography>
                </Box>
            ) : (
                <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={3}>
                    {filteredCourses.map((course) => (
                        <Box key={course._id}>
                            <CourseCard
                                course={course}
                                onEnroll={handleEnroll}
                                isEnrolled={isStudentEnrolled(course._id)}
                            />
                        </Box>
                    ))}
                </Box>
            )}
        </Container>
    );
};

export default CoursesPage;
