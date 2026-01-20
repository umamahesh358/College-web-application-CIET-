import React, { useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    Chip,
    LinearProgress,
    Alert,
    Avatar,
    Stepper,
    Step,
    StepLabel
} from '@mui/material';
import {
    Business,
    CheckCircle,
    AccessTime,
    Cancel,
    HowToReg
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getMyApplications } from '../placementSlice';

const ApplicationsPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { applications, loading, error } = useAppSelector((state) => state.placement);

    useEffect(() => {
        dispatch(getMyApplications());
    }, [dispatch]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'applied':
                return 'info';
            case 'shortlisted':
                return 'warning';
            case 'interviewed':
                return 'secondary';
            case 'selected':
                return 'success';
            case 'rejected':
                return 'error';
            default:
                return 'default';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'applied':
                return <AccessTime />;
            case 'shortlisted':
            case 'interviewed':
                return <HowToReg />;
            case 'selected':
                return <CheckCircle />;
            case 'rejected':
                return <Cancel />;
            default:
                return undefined;
        }
    };

    const statusSteps = ['Applied', 'Shortlisted', 'Interviewed', 'Result'];

    const getActiveStep = (status: string) => {
        switch (status) {
            case 'applied':
                return 0;
            case 'shortlisted':
                return 1;
            case 'interviewed':
                return 2;
            case 'selected':
            case 'rejected':
                return 3;
            default:
                return 0;
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 4 }}>
            <Container maxWidth="lg">
                <Typography variant="h4" gutterBottom fontWeight="bold">
                    My Applications
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Track the status of your placement applications
                </Typography>

                {loading && <LinearProgress sx={{ mb: 2 }} />}

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {applications.map((application) => (
                        <Card key={application._id}>
                            <CardContent>
                                {/* Header */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                    <Avatar
                                        src={application.drive.companyLogo}
                                        sx={{ width: 56, height: 56 }}
                                    >
                                        <Business />
                                    </Avatar>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="h6" fontWeight="bold">
                                            {application.drive.companyName}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {application.drive.jobRole}
                                        </Typography>
                                    </Box>
                                    <Chip
                                        icon={getStatusIcon(application.status)}
                                        label={application.status.toUpperCase()}
                                        color={getStatusColor(application.status) as any}
                                    />
                                </Box>

                                {/* Package & Details */}
                                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary">
                                            Package
                                        </Typography>
                                        <Typography variant="body1" fontWeight="medium">
                                            ₹{application.drive.package.min} - {application.drive.package.max} {application.drive.package.currency}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary">
                                            Applied On
                                        </Typography>
                                        <Typography variant="body1">
                                            {new Date(application.appliedAt).toLocaleDateString()}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary">
                                            Drive Date
                                        </Typography>
                                        <Typography variant="body1">
                                            {application.drive.driveDate
                                                ? new Date(application.drive.driveDate).toLocaleDateString()
                                                : 'TBA'}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Status Timeline */}
                                <Box sx={{ mt: 3 }}>
                                    <Stepper activeStep={getActiveStep(application.status)} alternativeLabel>
                                        {statusSteps.map((label, index) => {
                                            let stepProps: any = {};
                                            if (
                                                application.status === 'rejected' &&
                                                index === statusSteps.length - 1
                                            ) {
                                                stepProps.error = true;
                                            }
                                            return (
                                                <Step key={label} {...stepProps}>
                                                    <StepLabel>{label}</StepLabel>
                                                </Step>
                                            );
                                        })}
                                    </Stepper>
                                </Box>
                            </CardContent>
                        </Card>
                    ))}
                </Box>

                {applications.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography variant="h6" color="text.secondary">
                            You haven't applied to any drives yet
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Browse available drives and start applying!
                        </Typography>
                    </Box>
                )}
            </Container>
        </Box>
    );
};

export default ApplicationsPage;
