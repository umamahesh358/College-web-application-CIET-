import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Alert,
    CircularProgress
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/useRedux';
import { updateProfile } from '../studentSlice';
import SkillsManager from './SkillsManager';

interface ProfileEditDialogProps {
    open: boolean;
    onClose: () => void;
}

const ProfileEditDialog: React.FC<ProfileEditDialogProps> = ({ open, onClose }) => {
    const dispatch = useAppDispatch();
    const { profile, loading, error } = useAppSelector((state) => state.student);

    const [formData, setFormData] = useState({
        name: profile?.name || '',
        githubUrl: profile?.githubUrl || '',
        linkedinUrl: profile?.linkedinUrl || '',
        hobbies: profile?.hobbies || [],
        skills: profile?.skills || []
    });

    const [hobbiesText, setHobbiesText] = useState(
        profile?.hobbies?.join(', ') || ''
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSkillsChange = (skills: string[]) => {
        setFormData({
            ...formData,
            skills
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Convert hobbies text to array
        const hobbiesArray = hobbiesText
            .split(',')
            .map(h => h.trim())
            .filter(h => h.length > 0);

        const result = await dispatch(updateProfile({
            ...formData,
            hobbies: hobbiesArray
        }));

        if (updateProfile.fulfilled.match(result)) {
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Edit Profile</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            required
                        />

                        <TextField
                            label="GitHub URL"
                            name="githubUrl"
                            value={formData.githubUrl}
                            onChange={handleChange}
                            fullWidth
                            placeholder="https://github.com/username"
                            type="url"
                        />

                        <TextField
                            label="LinkedIn URL"
                            name="linkedinUrl"
                            value={formData.linkedinUrl}
                            onChange={handleChange}
                            fullWidth
                            placeholder="https://linkedin.com/in/username"
                            type="url"
                        />

                        <TextField
                            label="Hobbies"
                            value={hobbiesText}
                            onChange={(e) => setHobbiesText(e.target.value)}
                            fullWidth
                            placeholder="Reading, Sports, Gaming (comma separated)"
                            multiline
                            rows={2}
                        />

                        <SkillsManager
                            skills={formData.skills}
                            onChange={handleSkillsChange}
                        />
                    </Box>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        startIcon={loading && <CircularProgress size={20} />}
                    >
                        Save Changes
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ProfileEditDialog;
