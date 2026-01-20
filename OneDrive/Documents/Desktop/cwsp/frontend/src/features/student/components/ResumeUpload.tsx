import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Paper,
    LinearProgress,
    Alert,
    IconButton
} from '@mui/material';
import {
    CloudUpload,
    Description,
    Delete
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { uploadResume, deleteResume } from '../studentSlice';

const ResumeUpload: React.FC = () => {
    const dispatch = useAppDispatch();
    const { profile, loading } = useAppSelector((state) => state.student);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    const onDrop = async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0];

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setUploadError('File size must be less than 5MB');
            return;
        }

        // Validate file type
        if (file.type !== 'application/pdf') {
            setUploadError('Only PDF files are allowed');
            return;
        }

        setUploadError(null);
        setUploadSuccess(false);

        const result = await dispatch(uploadResume(file));

        if (uploadResume.fulfilled.match(result)) {
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
        } else {
            setUploadError('Failed to upload resume');
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf']
        },
        maxFiles: 1,
        disabled: loading
    });

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete your resume?')) {
            await dispatch(deleteResume());
        }
    };

    const handleDownload = () => {
        if (profile?.resume?.url) {
            window.open(`http://localhost:5000${profile.resume.url}`, '_blank');
        }
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Resume
            </Typography>

            {uploadSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    Resume uploaded successfully!
                </Alert>
            )}

            {uploadError && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setUploadError(null)}>
                    {uploadError}
                </Alert>
            )}

            {profile?.resume ? (
                <Paper
                    sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        bgcolor: 'action.hover'
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Description color="primary" />
                        <Box>
                            <Typography variant="body1">
                                {profile.resume.filename}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Uploaded on {new Date(profile.resume.uploadedAt).toLocaleDateString()}
                            </Typography>
                        </Box>
                    </Box>

                    <Box>
                        <Button
                            size="small"
                            onClick={handleDownload}
                            sx={{ mr: 1 }}
                        >
                            View
                        </Button>
                        <IconButton
                            size="small"
                            color="error"
                            onClick={handleDelete}
                            disabled={loading}
                        >
                            <Delete />
                        </IconButton>
                    </Box>
                </Paper>
            ) : (
                <Paper
                    {...getRootProps()}
                    sx={{
                        p: 4,
                        textAlign: 'center',
                        cursor: 'pointer',
                        border: '2px dashed',
                        borderColor: isDragActive ? 'primary.main' : 'divider',
                        bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                        transition: 'all 0.3s',
                        '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'action.hover'
                        }
                    }}
                >
                    <input {...getInputProps()} />
                    <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                        {isDragActive ? 'Drop your resume here' : 'Upload Resume'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Drag and drop a PDF file here, or click to browse
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        PDF only • Max 5MB
                    </Typography>
                </Paper>
            )}

            {loading && <LinearProgress sx={{ mt: 2 }} />}
        </Box>
    );
};

export default ResumeUpload;
