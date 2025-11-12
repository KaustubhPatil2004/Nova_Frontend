import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import TestActionHeader from '@/components/TestAction/TestActionHeader';

export default function TestActions() {
    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assessment color="primary" />
                Test Actions
            </Typography>
            <TestActionHeader />
        </Box>
    );
}