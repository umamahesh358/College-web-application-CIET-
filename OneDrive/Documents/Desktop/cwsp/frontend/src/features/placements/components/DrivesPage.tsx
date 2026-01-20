import React, { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    InputAdornment,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    Avatar,
    LinearProgress,
    Alert
} from '@mui/material';
import {
    Search,
    Business,
    CheckCircle,
    Cancel,
    CalendarToday
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getDrives, setFilters } from '../placementSlice';
import ApplyDialog from './ApplyDialog';
import { PlacementDrive } from '../placementService';

const DrivesPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { drives, loading, error, filters } = useAppSelector((state) => state.placement);
    const [searchText, setSearchText] = useState('');
    const [applyDialogOpen, setApplyDialogOpen] = useState(false);
    const [selectedDrive, setSelectedDrive] = useState<PlacementDrive | null>(null);

    useEffect(() => {
        dispatch(getDrives(filters));
    }, [dispatch, filters]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(e.target.value);
        dispatch(setFilters({ search: e.target.value }));
    };

    const handleApplyClick = (drive: PlacementDrive) => {
        setSelectedDrive(drive);
        setApplyDialogOpen(true);
    };

    const formatDeadline = (deadline: Date) => {
        const date = new Date(deadline);
        const daysLeft = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return {
            text: date.toLocaleDateString(),
            daysLeft,
            urgent: daysLeft <= 3
        };
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 4 }}>
            <Container maxWidth="lg">
                <Typography variant="h4" gutterBottom fontWeight="bold">
                    Placement Drives
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Browse and apply to available placement opportunities
                </Typography>

                <TextField
                    fullWidth
                    placeholder="Search by company name or job role..."
                    value={searchText}
                    onChange={handleSearch}
                    sx={{ mb: 3, bgcolor: 'white' }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search />
                            </InputAdornment>
                        ),
                    }}
                />

                {loading && <LinearProgress sx={{ mb: 2 }} />}

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Drives Grid */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
                    {drives?.map((drive) => {
                        const deadline = formatDeadline(drive.applicationDeadline);

                        return (
                            <Card key={drive._id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    {/* Company Header */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                        <Avatar
                                            src={drive.companyLogo}
                                            sx={{ width: 56, height: 56 }}
                                        >
                                            <Business />
                                        </Avatar>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="h6" fontWeight="bold">
                                                {drive.companyName}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {drive.jobRole}
                                            </Typography>
                                        </Box>
                                        {drive.isEligible ? (
                                            <Chip
                                                icon={<CheckCircle />}
                                                label="Eligible"
                                                color="success"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                icon={<Cancel />}
                                                label="Not Eligible"
                                                color="error"
                                                size="small"
                                            />
                                        )}
                                    </Box>

                                    {/* Package */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Package
                                        </Typography>
                                        <Typography variant="h6" color="primary">
                                            ₹{drive.package.min} - {drive.package.max} {drive.package.currency}
                                        </Typography>
                                    </Box>

                                    {/* Eligibility Criteria */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Eligibility
                                        </Typography>
                                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                            <Chip
                                                label={`CGPA ≥ ${drive.eligibility.minCGPA}`}
                                                size="small"
                                                variant="outlined"
                                            />
                                            <Chip
                                                label={`Backlogs ≤ ${drive.eligibility.maxBacklogs}`}
                                                size="small"
                                                variant="outlined"
                                            />
                                            {drive.eligibility.allowedBranches.length > 0 && (
                                                <Chip
                                                    label={drive.eligibility.allowedBranches.join(', ')}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            )}
                                        </Box>
                                    </Box>

                                    {/* Deadline */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CalendarToday fontSize="small" color="action" />
                                        <Typography variant="body2" color={deadline.urgent ? 'error' : 'text.secondary'}>
                                            Deadline: {deadline.text} ({deadline.daysLeft} days left)
                                        </Typography>
                                    </Box>

                                    {/* Not Eligible Reasons */}
                                    {!drive.isEligible && drive.eligibilityReasons && drive.eligibilityReasons.length > 0 && (
                                        <Alert severity="warning" sx={{ mt: 2 }}>
                                            {drive.eligibilityReasons[0]}
                                        </Alert>
                                    )}
                                </CardContent>

                                <CardActions sx={{ p: 2, pt: 0 }}>
                                    <Button
                                        fullWidth
                                        variant={drive.hasApplied ? 'outlined' : 'contained'}
                                        disabled={!drive.canApply || drive.hasApplied}
                                        onClick={() => handleApplyClick(drive)}
                                    >
                                        {drive.hasApplied ? 'Already Applied' : 'Apply Now'}
                                    </Button>
                                </CardActions>
                            </Card>
                        );
                    })}
                </Box>

                {drives.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography variant="h6" color="text.secondary">
                            No placement drives available
                        </Typography>
                    </Box>
                )}
            </Container>

            {/* Apply Dialog */}
            {selectedDrive && (
                <ApplyDialog
                    open={applyDialogOpen}
                    drive={selectedDrive}
                    onClose={() => {
                        setApplyDialogOpen(false);
                        setSelectedDrive(null);
                    }}
                />
            )}
        </Box>
    );
};

export default DrivesPage;
