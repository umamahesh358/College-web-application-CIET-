import React from 'react';
import {
    Box,
    Chip,
    Autocomplete,
    TextField,
    Typography
} from '@mui/material';

// Predefined list of common skills
const AVAILABLE_SKILLS = [
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Python',
    'Java',
    'C++',
    'C',
    'MongoDB',
    'MySQL',
    'PostgreSQL',
    'Express.js',
    'Next.js',
    'Vue.js',
    'Angular',
    'Django',
    'Flask',
    'Spring Boot',
    'Git',
    'Docker',
    'Kubernetes',
    'AWS',
    'Azure',
    'GCP',
    'Machine Learning',
    'Data Science',
    'TensorFlow',
    'PyTorch',
    'AI/ML',
    'DevOps',
    'CI/CD',
    'REST API',
    'GraphQL',
    'HTML',
    'CSS',
    'Tailwind CSS',
    'Material-UI',
    'React Native',
    'Flutter',
    'Firebase',
    'Redis',
    'Elasticsearch',
    'Linux',
    'Agile',
    'Scrum'
];

interface SkillsManagerProps {
    skills: string[];
    onChange: (skills: string[]) => void;
    maxSkills?: number;
}

const SkillsManager: React.FC<SkillsManagerProps> = ({
    skills,
    onChange,
    maxSkills = 10
}) => {
    const handleSkillsChange = (_event: any, newValue: string[]) => {
        if (newValue.length <= maxSkills) {
            onChange(newValue);
        }
    };

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Skills ({skills.length}/{maxSkills})
            </Typography>

            <Autocomplete
                multiple
                options={AVAILABLE_SKILLS}
                value={skills}
                onChange={handleSkillsChange}
                freeSolo
                renderTags={(value: readonly string[], getTagProps) =>
                    value.map((option: string, index: number) => (
                        <Chip
                            variant="outlined"
                            label={option}
                            {...getTagProps({ index })}
                            key={option}
                        />
                    ))
                }
                renderInput={(params) => (
                    <TextField
                        {...params}
                        variant="outlined"
                        placeholder={skills.length < maxSkills ? "Add skills..." : "Max skills reached"}
                        helperText={`Select or type to add skills (max ${maxSkills})`}
                    />
                )}
                disabled={skills.length >= maxSkills}
            />
        </Box>
    );
};

export default SkillsManager;
