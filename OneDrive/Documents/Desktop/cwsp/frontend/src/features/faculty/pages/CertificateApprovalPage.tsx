import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    CircularProgress,
    Link
} from '@mui/material';
import { Check as ApproveIcon, Close as RejectIcon } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getPendingCertificates, updateCertificateStatus, clearMessages } from '../../certificates/certificateSlice';

const CertificateApprovalPage = () => {
    const dispatch = useAppDispatch();
    const { pendingCertificates, loading, error, successMessage } = useAppSelector((state) => state.certificates);
    const [open, setOpen] = useState(false);
    const [selectedCert, setSelectedCert] = useState<{ id: string, status: 'approved' | 'rejected' } | null>(null);
    const [remarks, setRemarks] = useState('');

    useEffect(() => {
        dispatch(getPendingCertificates());
        return () => {
            dispatch(clearMessages());
        };
    }, [dispatch]);

    const handleAction = (id: string, status: 'approved' | 'rejected') => {
        setSelectedCert({ id, status });
        setRemarks(status === 'approved' ? 'Approved' : 'Rejected');
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setSelectedCert(null);
        setRemarks('');
    };

    const handleSubmit = async () => {
        if (selectedCert) {
            await dispatch(updateCertificateStatus({
                id: selectedCert.id,
                status: selectedCert.status,
                remarks
            }));
            handleClose();
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>Certificate Approvals</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Review pending certificate submissions from your class students.
            </Typography>

            {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading && pendingCertificates.length === 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress />
                </Box>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Student</TableCell>
                                <TableCell>Roll Number</TableCell>
                                <TableCell>Title</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell>Uploaded Date</TableCell>
                                <TableCell>Evidence</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {pendingCertificates.map((cert) => (
                                <TableRow key={cert._id}>
                                    <TableCell>{cert.student.name}</TableCell>
                                    <TableCell>{cert.student.rollNumber}</TableCell>
                                    <TableCell>{cert.title}</TableCell>
                                    <TableCell>
                                        <Chip label={cert.category} size="small" />
                                    </TableCell>
                                    <TableCell>{new Date(cert.uploadedAt).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Link href={`http://localhost:5000${cert.fileUrl}`} target="_blank" underline="hover">
                                            View File
                                        </Link>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Button
                                            color="success"
                                            size="small"
                                            startIcon={<ApproveIcon />}
                                            onClick={() => handleAction(cert._id, 'approved')}
                                            sx={{ mr: 1 }}
                                        >
                                            Approve
                                        </Button>
                                        <Button
                                            color="error"
                                            size="small"
                                            startIcon={<RejectIcon />}
                                            onClick={() => handleAction(cert._id, 'rejected')}
                                        >
                                            Reject
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {pendingCertificates.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography sx={{ py: 3 }} color="text.secondary">
                                            No pending certificates to review.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Dialog open={open} onClose={handleClose}>
                <DialogTitle>
                    {selectedCert?.status === 'approved' ? 'Approve Certificate' : 'Reject Certificate'}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Remarks"
                        fullWidth
                        multiline
                        rows={3}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        helperText="Provide feedback or reasons for your decision."
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        color={selectedCert?.status === 'approved' ? 'success' : 'error'}
                    >
                        Confirm {selectedCert?.status === 'approved' ? 'Approval' : 'Rejection'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default CertificateApprovalPage;
