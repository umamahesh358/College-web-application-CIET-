import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    CardActions,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Alert,
    CircularProgress,
    IconButton
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, FileDownload as FileIcon } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { getMyCertificates, uploadCertificate, deleteCertificate, clearMessages } from '../../certificates/certificateSlice';

const CATEGORIES = ['Academic', 'Co-curricular', 'Extra-curricular', 'Sports', 'Internship', 'Workshop', 'Other'];

const StudentCertificatesPage = () => {
    const dispatch = useAppDispatch();
    const { certificates, loading, error, successMessage } = useAppSelector((state) => state.certificates);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        category: 'Other',
        file: null as File | null
    });

    useEffect(() => {
        dispatch(getMyCertificates());
        return () => {
            dispatch(clearMessages());
        };
    }, [dispatch]);

    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setFormData({ title: '', category: 'Other', file: null });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, file: e.target.files[0] });
        }
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.file) {
            return;
        }

        const data = new FormData();
        data.append('title', formData.title);
        data.append('category', formData.category);
        data.append('certificate', formData.file);

        await dispatch(uploadCertificate(data));
        handleClose();
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this certificate?')) {
            dispatch(deleteCertificate(id));
        }
    };

    const getStatusColor = (status: string): "success" | "error" | "warning" => {
        switch (status) {
            case 'approved': return 'success';
            case 'rejected': return 'error';
            default: return 'warning';
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4">My Certificates</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpen}
                >
                    Upload Certificate
                </Button>
            </Box>

            {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading && certificates.length === 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {certificates.map((cert) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={cert._id}>
                            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Chip label={cert.category} size="small" variant="outlined" />
                                        <Chip
                                            label={cert.status.toUpperCase()}
                                            size="small"
                                            color={getStatusColor(cert.status)}
                                        />
                                    </Box>
                                    <Typography variant="h6" gutterBottom>
                                        {cert.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Uploaded: {new Date(cert.uploadedAt).toLocaleDateString()}
                                    </Typography>
                                    {cert.remarks && (
                                        <Alert severity={cert.status === 'rejected' ? 'error' : 'info'} sx={{ mt: 2 }}>
                                            Remarks: {cert.remarks}
                                        </Alert>
                                    )}
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        startIcon={<FileIcon />}
                                        href={`http://localhost:5000${cert.fileUrl}`}
                                        target="_blank"
                                    >
                                        View File
                                    </Button>
                                    {cert.status === 'pending' && (
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => handleDelete(cert._id)}
                                            sx={{ ml: 'auto' }}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                    {certificates.length === 0 && (
                        <Grid size={{ xs: 12 }}>
                            <Alert severity="info" variant="outlined">
                                No certificates uploaded yet. Click "Upload Certificate" to add one.
                            </Alert>
                        </Grid>
                    )}
                </Grid>
            )}

            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>Upload Certificate</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Certificate Title"
                            fullWidth
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                        <TextField
                            select
                            label="Category"
                            fullWidth
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            {CATEGORIES.map((cat) => (
                                <MenuItem key={cat} value={cat}>
                                    {cat}
                                </MenuItem>
                            ))}
                        </TextField>
                        <Button
                            variant="outlined"
                            component="label"
                            fullWidth
                            sx={{ height: 56 }}
                        >
                            {formData.file ? formData.file.name : 'Choose File (PDF/Image)'}
                            <input
                                type="file"
                                hidden
                                accept="application/pdf,image/*"
                                onChange={handleFileChange}
                            />
                        </Button>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={!formData.title || !formData.file || loading}
                    >
                        {loading ? 'Uploading...' : 'Upload'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default StudentCertificatesPage;
