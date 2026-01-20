import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Divider,
    Alert,
    CircularProgress
} from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { applyToDrive, getDrives } from '../placementSlice';
import { PlacementDrive } from '../placementService';

interface ApplyDialogProps {
    open: boolean;
    drive: PlacementDrive;
    onClose: () => void;
}

const ApplyDialog: React.FC<ApplyDialogProps> = ({ open, drive, onClose }) => {
    const dispatch = useAppDispatch();
    const { loading } = useAppSelector((state) => state.placement);
    const { profile } = useAppSelector((state) => state.student);
    const [success, setSuccess] = useState(false);

    const handleApply = async () => {
        const result = await dispatch(applyToDrive(drive._id));

        if (applyToDrive.fulfilled.match(result)) {
            setSuccess(true);
            // Refresh drives list
            setTimeout(() => {
                dispatch(getDrives({}));
                onClose();
                setSuccess(false);
            }, 2000);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {success ? 'Application Submitted!' : 'Confirm Application'}
            </DialogTitle>
            <Divider />

            <DialogContent>
                {success ? (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                        <CheckCircle color="success" sx={{ fontSize: 64, mb: 2 }} />
                        <Typography variant="h6" gutterBottom>
                            Successfully Applied!
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Your application has been submitted to {drive.companyName}
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <Typography variant="body1" gutterBottom>
                            You are about to apply for:
                        </Typography>

                        <Box sx={{ my: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                            <Typography variant="h6" gutterBottom>
                                {drive.companyName}
                            </Typography>
                            <Typography variant="body1" color="primary" gutterBottom>
                                {drive.jobRole}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Package: ₹{drive.package.min} - {drive.package.max} {drive.package.currency}
                            </Typography>
                        </Box>

                        <Alert severity="info" sx={{ mb: 2 }}>
                            <Typography variant="body2">
                                <strong>Your Resume:</strong> {profile?.resume?.filename || 'No resume uploaded'}
                            </Typography>
                        </Alert>

                        {!profile?.resume && (
                            <Alert severity="warning" sx={{ mb: 2 }}>
                                You haven't uploaded a resume yet. Please upload one from your profile before applying.
                            </Alert>
                        )}

                        <Typography variant="body2" color="text.secondary">
                            Make sure all your profile information is up to date. The employer will receive your current profile details and resume.
                        </Typography>
                    </>
                )}
            </DialogContent>

            {!success && (
                <DialogActions>
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleApply}
                        disabled={loading || !profile?.resume}
                        startIcon={loading && <CircularProgress size={20} />}
                    >
                        Confirm & Apply
                    </Button>
                </DialogActions>
            )}
        </Dialog>
    );
};

export default ApplyDialog;
