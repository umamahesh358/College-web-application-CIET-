import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Avatar,
    Paper,
    LinearProgress,
    Alert,
    IconButton
} from '@mui/material';
import {
    CloudUpload,
    Delete,
    CameraAlt
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { uploadPhoto, deletePhoto } from '../studentSlice';

const PhotoUpload: React.FC = () => {
    const dispatch = useAppDispatch();
    const { profile, loading } = useAppSelector((state) => state.student);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    const onDrop = async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0];

        // Validate file size (2MB max)
        if (file.size > 2 * 1024 * 1024) {
            setUploadError('File size must be less than 2MB');
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setUploadError('Only image files are allowed');
            return;
        }

        setUploadError(null);
        setUploadSuccess(false);

        const result = await dispatch(uploadPhoto(file));

        if (uploadPhoto.fulfilled.match(result)) {
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
        } else {
            setUploadError('Failed to upload photo');
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png']
        },
        maxFiles: 1,
        disabled: loading
    });

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete your profile photo?')) {
            await dispatch(deletePhoto());
        }
    };

    const photoUrl = profile?.profilePhoto?.url
        ? `http://localhost:5000${profile.profilePhoto.url}`
        : undefined;

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Profile Photo
            </Typography>

            {uploadSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    Photo uploaded successfully!
                </Alert>
            )}

            {uploadError && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setUploadError(null)}>
                    {uploadError}
                </Alert>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Avatar
                    src={photoUrl}
                    sx={{
                        width: 120,
                        height: 120,
                        bgcolor: 'primary.main',
                        fontSize: 48
                    }}
                >
                    {!photoUrl && profile?.name?.charAt(0)}
                </Avatar>

                <Box sx={{ flex: 1 }}>
                    <Paper
                        {...getRootProps()}
                        sx={{
                            p: 2,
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
                        <CameraAlt sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                        <Typography variant="body1">
                            {isDragActive ? 'Drop photo here' : photoUrl ? 'Change Photo' : 'Upload Photo'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            JPG or PNG • Max 2MB
                        </Typography>
                    </Paper>

                    {photoUrl && (
                        <Button
                            startIcon={<Delete />}
                            color="error"
                            onClick={handleDelete}
                            disabled={loading}
                            sx={{ mt: 1 }}
                            size="small"
                        >
                            Remove Photo
                        </Button>
                    )}
                </Box>
            </Box>

            {loading && <LinearProgress sx={{ mt: 2 }} />}
        </Box>
    );
};

export default PhotoUpload;
