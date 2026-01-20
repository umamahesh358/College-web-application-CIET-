import React from 'react';
import {
    Card,
    CardContent,
    CardActions,
    Typography,
    Button,
    Chip,
    Box,
    Divider,
    Tooltip
} from '@mui/material';
import {
    School,
    Person,
    Class,
    CheckCircle,
    Info
} from '@mui/icons-material';
import { Course } from '../academicService';

interface CourseCardProps {
    course: Course;
    onEnroll?: (courseId: string) => void;
    isEnrolled?: boolean;
    showEnrollButton?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({
    course,
    onEnroll,
    isEnrolled = false,
    showEnrollButton = true
}) => {

    const getCourseTypeColor = (type: string) => {
        switch (type) {
            case 'core': return 'primary';
            case 'elective': return 'secondary';
            case 'lab': return 'warning';
            default: return 'default';
        }
    };

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {isEnrolled && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        zIndex: 1,
                        bgcolor: 'success.main',
                        color: 'white',
                        borderRadius: '50%',
                        p: 0.5
                    }}
                >
                    <CheckCircle fontSize="small" />
                </Box>
            )}

            <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="div" gutterBottom>
                        {course.code}
                    </Typography>
                    <Chip
                        label={course.type.toUpperCase()}
                        color={getCourseTypeColor(course.type) as any}
                        size="small"
                    />
                </Box>

                <Typography variant="subtitle1" component="div" sx={{ fontWeight: 'bold', mb: 2, height: '3.2em', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {course.name}
                </Typography>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <School fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                            {course.credits} Credits • Sem {course.semester}
                        </Typography>
                    </Box>

                    {course.faculty && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Person fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                                {course.faculty}
                            </Typography>
                        </Box>
                    )}

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Class fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                            {course.department?.name || 'Department'}
                        </Typography>
                    </Box>
                </Box>

                {course.description && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                        }}>
                            {course.description}
                        </Typography>
                    </Box>
                )}
            </CardContent>

            {showEnrollButton && (
                <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                        fullWidth
                        variant={isEnrolled ? "outlined" : "contained"}
                        color={isEnrolled ? "success" : "primary"}
                        onClick={() => !isEnrolled && onEnroll && onEnroll(course._id)}
                        disabled={isEnrolled}
                        startIcon={isEnrolled ? <CheckCircle /> : <School />}
                    >
                        {isEnrolled ? 'Enrolled' : 'Enroll Now'}
                    </Button>
                </CardActions>
            )}
        </Card>
    );
};

export default CourseCard;
