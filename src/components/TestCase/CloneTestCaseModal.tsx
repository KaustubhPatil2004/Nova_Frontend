import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box
} from '@mui/material';
import { toast } from 'react-toastify';
import { cloneTestCase } from '@/api/testCase.api';

interface CloneTestCaseModalProps {
    open: boolean;
    onClose: () => void;
    testCaseData: {
        id: string;
        testCaseName: string;
        description: string;
        workflowId?: string;
    };
    onSave: (data: { testCaseId: string; testCaseName: string; description: string }) => void;
}

export default function CloneTestCaseModal({
    open,
    onClose,
    testCaseData,
    onSave
}: CloneTestCaseModalProps) {
    const [testCaseName, setTestCaseName] = useState(`${testCaseData.testCaseName} (Copy)`);
    const [description, setDescription] = useState(testCaseData.description);
    const [workflowId, setWorkflowId] = useState(testCaseData.workflowId || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!testCaseName.trim()) {
            toast.error('Work flow name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await cloneTestCase({
                id: testCaseData.id,
                testCaseName: testCaseName.trim(),
                workflowId: workflowId.trim() || undefined,
                description: description.trim()
            });

            onSave({
                testCaseId: response.data.data._id,
                testCaseName: testCaseName.trim(),
                description: description.trim()
            });
            onClose();
        } catch (error: any) {
            console.error('Clone error:', error);
            toast.error(error?.response?.data?.message || 'Failed to clone work flow');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Clone Work Flow</DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <TextField
                        label="Work Flow Name"
                        value={testCaseName}
                        onChange={(e) => setTestCaseName(e.target.value)}
                        fullWidth
                        required
                        autoFocus
                    />
                    <TextField
                        label="Work Flow ID (optional)"
                        value={workflowId}
                        onChange={(e) => setWorkflowId(e.target.value)}
                        fullWidth
                    />
                    <TextField
                        label="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        fullWidth
                        multiline
                        rows={3}
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Cloning...' : 'Clone'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}