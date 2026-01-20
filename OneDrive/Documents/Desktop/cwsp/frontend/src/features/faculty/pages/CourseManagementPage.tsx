import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Paper,
    Tabs,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    Avatar,
    Chip,
    Alert,
    CircularProgress,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import {
    ArrowBack,
    Save,
    CheckCircle,
    Cancel,
    Edit
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getCourseStudents, updateStudentMarks, updateStudentAttendance, clearSuccess } from '../facultySlice';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`course-tabpanel-${index}`}
            aria-labelledby={`course-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

const CourseManagementPage: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { selectedCourseStudents, loading, error, successMessage } = useAppSelector((state) => state.faculty);
    const { assignedCourses } = useAppSelector((state) => state.faculty);
    const [tabValue, setTabValue] = useState(0);

    // Find course details from assignedCourses
    const course = assignedCourses.find(c => c._id === courseId);

    // State for editing
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [editType, setEditType] = useState<'marks' | 'attendance'>('marks');

    // Form state
    const [marksForm, setMarksForm] = useState({
        test1: '',
        test2: '',
        assignments: '',
        external: ''
    });

    const [attendanceForm, setAttendanceForm] = useState({
        totalClasses: '',
        attendedClasses: ''
    });

    useEffect(() => {
        if (courseId) {
            dispatch(getCourseStudents(courseId));
        }
    }, [dispatch, courseId]);

    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => {
                dispatch(clearSuccess());
                setEditDialogOpen(false);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, dispatch]);

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const handleEditClick = (student: any, type: 'marks' | 'attendance') => {
        setSelectedStudent(student);
        setEditType(type);

        if (type === 'marks') {
            setMarksForm({
                test1: student.marks.internals.test1?.toString() || '',
                test2: student.marks.internals.test2?.toString() || '',
                assignments: student.marks.internals.assignments?.toString() || '',
                external: student.marks.external?.toString() || ''
            });
        } else {
            setAttendanceForm({
                totalClasses: student.attendance.totalClasses?.toString() || '',
                attendedClasses: student.attendance.attendedClasses?.toString() || ''
            });
        }

        setEditDialogOpen(true);
    };

    const handleSave = () => {
        if (!selectedStudent || !selectedStudent._id) return;

        if (editType === 'marks') {
            const marksData = {
                internal: {
                    test1: marksForm.test1 ? Number(marksForm.test1) : null,
                    test2: marksForm.test2 ? Number(marksForm.test2) : null,
                    assignments: marksForm.assignments ? Number(marksForm.assignments) : null
                },
                external: marksForm.external ? Number(marksForm.external) : undefined
            };
            dispatch(updateStudentMarks({ enrollmentId: selectedStudent._id, marks: marksData }));
        } else {
            const attendanceData = {
                totalClasses: attendanceForm.totalClasses ? Number(attendanceForm.totalClasses) : undefined,
                attendedClasses: attendanceForm.attendedClasses ? Number(attendanceForm.attendedClasses) : undefined
            };
            dispatch(updateStudentAttendance({ enrollmentId: selectedStudent._id, data: attendanceData }));
        }
    };

    if (!course) {
        return (
            <Container sx={{ mt: 4 }}>
                <Alert severity="error">Course not found or access denied.</Alert>
                <Button startIcon={<ArrowBack />} onClick={() => navigate('/faculty/dashboard')} sx={{ mt: 2 }}>
                    Back to Dashboard
                </Button>
            </Container>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 4 }}>
            <Container maxWidth="lg">
                {/* Header */}
                <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={() => navigate('/faculty/dashboard')}>
                        <ArrowBack />
                    </IconButton>
                    <Box>
                        <Typography variant="h4" fontWeight="bold">
                            {course.name}
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            {course.code} • {course.department.code} • Semester {course.semester}
                        </Typography>
                    </Box>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
                {successMessage && <Alert severity="success" sx={{ mb: 3 }}>{successMessage}</Alert>}

                <Paper sx={{ mb: 4 }}>
                    <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth">
                        <Tab label="Student List & Details" />
                        <Tab label="Marks Entry" />
                        <Tab label="Attendance" />
                    </Tabs>

                    {/* Student List Tab */}
                    <TabPanel value={tabValue} index={0}>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Roll Number</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Email</TableCell>
                                        <TableCell align="center">Attendance</TableCell>
                                        <TableCell align="center">Grade</TableCell>
                                        <TableCell align="center">Total Marks</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {selectedCourseStudents.map((student) => (
                                        <TableRow key={student._id}>
                                            <TableCell sx={{ fontWeight: 'bold' }}>{student.student.rollNumber}</TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Avatar src={student.student.photoUrl}>{student.student.name[0]}</Avatar>
                                                    {student.student.name}
                                                </Box>
                                            </TableCell>
                                            <TableCell>{student.student.email}</TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`${student.attendance.percentage}%`}
                                                    color={student.attendance.percentage >= 75 ? 'success' : 'error'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                {student.grade ? <Chip label={student.grade} color="primary" size="small" /> : '-'}
                                            </TableCell>
                                            <TableCell align="center">{student.marks.total || '-'}</TableCell>
                                        </TableRow>
                                    ))}
                                    {selectedCourseStudents.length === 0 && !loading && (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center">No students enrolled</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </TabPanel>

                    {/* Marks Entry Tab */}
                    <TabPanel value={tabValue} index={1}>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Roll Number</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell align="center">Test 1 (20)</TableCell>
                                        <TableCell align="center">Test 2 (20)</TableCell>
                                        <TableCell align="center">Assignments (10)</TableCell>
                                        <TableCell align="center">External (50)</TableCell>
                                        <TableCell align="center">Total</TableCell>
                                        <TableCell align="center">Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {selectedCourseStudents.map((student) => (
                                        <TableRow key={student._id}>
                                            <TableCell>{student.student.rollNumber}</TableCell>
                                            <TableCell>{student.student.name}</TableCell>
                                            <TableCell align="center">{student.marks.internals.test1 ?? '-'}</TableCell>
                                            <TableCell align="center">{student.marks.internals.test2 ?? '-'}</TableCell>
                                            <TableCell align="center">{student.marks.internals.assignments ?? '-'}</TableCell>
                                            <TableCell align="center">{student.marks.external ?? '-'}</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 'bold' }}>{student.marks.total ?? '-'}</TableCell>
                                            <TableCell align="center">
                                                <IconButton color="primary" onClick={() => handleEditClick(student, 'marks')}>
                                                    <Edit />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </TabPanel>

                    {/* Attendance Entry Tab */}
                    <TabPanel value={tabValue} index={2}>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Roll Number</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell align="center">Total Classes</TableCell>
                                        <TableCell align="center">Attended</TableCell>
                                        <TableCell align="center">Percentage</TableCell>
                                        <TableCell align="center">Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {selectedCourseStudents.map((student) => (
                                        <TableRow key={student._id}>
                                            <TableCell>{student.student.rollNumber}</TableCell>
                                            <TableCell>{student.student.name}</TableCell>
                                            <TableCell align="center">{student.attendance.totalClasses}</TableCell>
                                            <TableCell align="center">{student.attendance.attendedClasses}</TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`${student.attendance.percentage}%`}
                                                    color={student.attendance.percentage >= 75 ? 'success' : 'error'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <IconButton color="primary" onClick={() => handleEditClick(student, 'attendance')}>
                                                    <Edit />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </TabPanel>
                </Paper>
            </Container>

            {/* Edit Dialog */}
            <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editType === 'marks' ? 'Update Marks' : 'Update Attendance'} - {selectedStudent?.student.name}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {editType === 'marks' ? (
                            <>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        label="Test 1 (Max 20)"
                                        type="number"
                                        fullWidth
                                        value={marksForm.test1}
                                        onChange={(e) => setMarksForm({ ...marksForm, test1: e.target.value })}
                                        InputProps={{ inputProps: { min: 0, max: 20 } }}
                                    />
                                    <TextField
                                        label="Test 2 (Max 20)"
                                        type="number"
                                        fullWidth
                                        value={marksForm.test2}
                                        onChange={(e) => setMarksForm({ ...marksForm, test2: e.target.value })}
                                        InputProps={{ inputProps: { min: 0, max: 20 } }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        label="Assignments (Max 10)"
                                        type="number"
                                        fullWidth
                                        value={marksForm.assignments}
                                        onChange={(e) => setMarksForm({ ...marksForm, assignments: e.target.value })}
                                        InputProps={{ inputProps: { min: 0, max: 10 } }}
                                    />
                                    <TextField
                                        label="External (Max 50)"
                                        type="number"
                                        fullWidth
                                        value={marksForm.external}
                                        onChange={(e) => setMarksForm({ ...marksForm, external: e.target.value })}
                                        InputProps={{ inputProps: { min: 0, max: 50 } }}
                                    />
                                </Box>
                            </>
                        ) : (
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <TextField
                                    label="Total Classes"
                                    type="number"
                                    fullWidth
                                    value={attendanceForm.totalClasses}
                                    onChange={(e) => setAttendanceForm({ ...attendanceForm, totalClasses: e.target.value })}
                                />
                                <TextField
                                    label="Attended Classes"
                                    type="number"
                                    fullWidth
                                    value={attendanceForm.attendedClasses}
                                    onChange={(e) => setAttendanceForm({ ...attendanceForm, attendedClasses: e.target.value })}
                                />
                            </Box>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)} startIcon={<Cancel />}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} variant="contained" disabled={loading} startIcon={loading ? <CircularProgress size={20} /> : <Save />}>
                        Save Changes
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default CourseManagementPage;
