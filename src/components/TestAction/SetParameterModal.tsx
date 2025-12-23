import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from '@mui/material';
import { Parameter } from '@/types/testAction.types';

interface ParameterData {
    name: string;
    type: string;
    value?: string;
    required?: boolean;
    description: string;
    paramType: "input" | "output" | "inputoutput" | "local";
}

interface SetParameterModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (parameters: ParameterData[]) => void;
    title?: string;
    paramterData?: Parameter[];
}

export default function SetParameterModal({ 
    open, 
    onClose, 
    onSave, 
    title = "Set Parameter Values",
    paramterData = []
}: SetParameterModalProps) {
    const [parameterValues, setParameterValues] = useState<{[key: string]: string}>({});
    const [errors, setErrors] = useState<{[key: string]: string}>({});

    // Update values when paramterData changes or modal opens
    useEffect(() => {
        if (open && paramterData && paramterData.length > 0) {
            const initialValues: {[key: string]: string} = {};
            paramterData.forEach(param => {
                initialValues[param.name] = param.value || '';
            });
            setParameterValues(initialValues);
            setErrors({});
        }
    }, [open, paramterData]);

    const validateValues = (): boolean => {
        const newErrors: {[key: string]: string} = {};
        let isValid = true;

        paramterData.forEach(param => {
            const value = parameterValues[param.name];
            if (!value?.trim()) {
                newErrors[param.name] = 'Value is required';
                isValid = false;
            }
        });

        setErrors(newErrors);
        return isValid;
    };

    const handleValueChange = (paramName: string, newValue: string) => {
        setParameterValues(prev => ({
            ...prev,
            [paramName]: newValue
        }));

        // Clear error when user starts typing
        if (errors[paramName]) {
            setErrors(prev => ({
                ...prev,
                [paramName]: ''
            }));
        }
    };

    const handleSave = () => {
        if (validateValues()) {
            const updatedParameters: ParameterData[] = paramterData.map(param => ({
                name: param.name,
                type: param.type,
                value: parameterValues[param.name],
                required: false,
                description: param.description,
                paramType: param.paramType
            }));
            onSave(updatedParameters);
            handleClose();
        }
    };

    const handleClose = () => {
        setParameterValues({});
        setErrors({});
        onClose();
    };

    if (!paramterData || paramterData.length === 0) {
        return (
            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>No Input Parameters</DialogTitle>
                <DialogContent>
                    <Typography>No input parameters found to set values for.</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Close</Button>
                </DialogActions>
            </Dialog>
        );
    }

    return (
        <Dialog 
            open={open} 
            onClose={handleClose} 
            maxWidth="md" 
            fullWidth
            PaperProps={{
                sx: { borderRadius: 2 }
            }}
        >
            <DialogTitle sx={{ 
                fontSize: '1.2rem', 
                fontWeight: 600, 
                borderBottom: '1px solid #e0e0e0',
                pb: 2 
            }}>
                {title}
            </DialogTitle>

            <DialogContent sx={{ pt: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Info Text */}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Set values for the following input parameters. All fields are required.
                    </Typography>

                    {/* Parameters Table */}
                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ 
                                        fontWeight: 600, 
                                        backgroundColor: '#f5f5f5',
                                        width: '30%'
                                    }}>
                                        Parameter Name
                                    </TableCell>
                                    <TableCell sx={{ 
                                        fontWeight: 600, 
                                        backgroundColor: '#f5f5f5',
                                        width: '70%'
                                    }}>
                                        Value
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paramterData.map((param, __index) => (
                                    <TableRow 
                                        key={param.name}
                                        sx={{ 
                                            '&:nth-of-type(odd)': { 
                                                backgroundColor: '#fafafa' 
                                            },
                                            '&:hover': {
                                                backgroundColor: '#f0f0f0'
                                            }
                                        }}
                                    >
                                        <TableCell sx={{ 
                                            verticalAlign: 'top',
                                            pt: 2,
                                            pb: 2
                                        }}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                <Typography variant="body2" sx={{ 
                                                    fontFamily: 'monospace', 
                                                    fontWeight: 600,
                                                    color: '#1976d2'
                                                }}>
                                                    {param.name}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {param.type} | {param.paramType}
                                                </Typography>
                                                {param.description && (
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                        {param.description}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ 
                                            verticalAlign: 'top',
                                            pt: 1,
                                            pb: 1
                                        }}>
                                            <TextField
                                                value={parameterValues[param.name] || ''}
                                                onChange={(e) => handleValueChange(param.name, e.target.value)}
                                                error={!!errors[param.name]}
                                                helperText={errors[param.name]}
                                                fullWidth
                                                size="small"
                                                placeholder={`Enter value for ${param.name}`}
                                                multiline={param.type === 'object' || param.type === 'array'}
                                                rows={param.type === 'object' || param.type === 'array' ? 3 : 1}
                                                sx={{
                                                    '& .MuiInputBase-root': {
                                                        fontFamily: 'monospace',
                                                        fontSize: '0.85rem'
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Summary Info */}
                    <Box sx={{ 
                        mt: 2, 
                        p: 2, 
                        backgroundColor: '#f5f5f5', 
                        borderRadius: 1,
                        border: '1px solid #e0e0e0'
                    }}>
                        <Typography variant="caption" color="text.secondary">
                            <strong>Total Parameters:</strong> {paramterData.length} input parameter{paramterData.length !== 1 ? 's' : ''} found
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ 
                p: 3, 
                borderTop: '1px solid #e0e0e0',
                gap: 1 
            }}>
                <Button 
                    onClick={handleClose}
                    variant="outlined"
                    sx={{ textTransform: 'none' }}
                >
                    Cancel
                </Button>
                <Button 
                    onClick={handleSave}
                    variant="contained"
                    sx={{ 
                        textTransform: 'none',
                        backgroundColor: '#1976d2',
                        '&:hover': {
                            backgroundColor: '#115293'
                        }
                    }}
                >
                    Save All Values
                </Button>
            </DialogActions>
        </Dialog>
    );
}