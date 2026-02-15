import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    IconButton,
    Slide,
    Divider,
    FormControl,
    Select,
    MenuItem
} from "@mui/material";
import {
    Close as CloseIcon,
    Save as SaveIcon,
    Folder as FolderIcon
} from "@mui/icons-material";
import { useState, forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import { TransitionProps } from '@mui/material/transitions';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface CreateTestSuiteModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (suiteData: TestSuiteFormData) => void;
}

export interface TestSuiteFormData {
    name: string;
    description: string;
    executionOrder: 'SEQUENTIAL' | 'PARALLEL';
}

export default function CreateTestSuiteModal({ 
    open, 
    onClose, 
    onSave 
}: CreateTestSuiteModalProps) {
    const theme = useTheme();
    const [formData, setFormData] = useState<TestSuiteFormData>({
        name: '',
        description: '',
        executionOrder: 'SEQUENTIAL'
    });

    const handleInputChange = (field: keyof TestSuiteFormData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = () => {
        if (!formData.name.trim()) {
            alert('Suite name is required');
            return;
        }
        onSave(formData);
        handleReset();
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const handleReset = () => {
        setFormData({
            name: '',
            description: '',
            executionOrder: 'SEQUENTIAL'
        });
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            TransitionComponent={Transition}
            keepMounted={false}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    boxShadow: theme.shadows[20],
                    overflow: 'hidden',
                    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)'
                }
            }}
        >
            <DialogTitle 
                sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    p: 2.5,
                    position: 'relative'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <FolderIcon sx={{ fontSize: '1.4rem' }} />
                    <Typography variant="h6" sx={{ 
                        fontWeight: 600,
                        fontSize: '1.1rem'
                    }}>
                        Create Test Suite
                    </Typography>
                </Box>
                
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
                    sx={{
                        position: 'absolute',
                        right: 12,
                        top: 12,
                        color: 'white',
                        width: 36,
                        height: 36,
                        '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            transform: 'scale(1.1)'
                        },
                        transition: 'all 0.2s ease-in-out'
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {/* Suite Name */}
                    <Box>
                        <Typography variant="body2" sx={{ 
                            mb: 1, 
                            mt: 1,
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                            fontSize: '0.875rem'
                        }}>
                            Suite Name *
                        </Typography>
                        <TextField
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="Enter suite name..."
                            required
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    fontSize: '0.9rem',
                                    '& fieldset': {
                                        borderColor: theme.palette.divider
                                    },
                                    '&:hover fieldset': {
                                        borderColor: theme.palette.primary.main
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: theme.palette.primary.main,
                                        borderWidth: 2
                                    }
                                }
                            }}
                        />
                    </Box>

                    <Divider sx={{ my: 0.5 }} />

                    {/* Execution Order */}
                    <Box>
                        <Typography variant="body2" sx={{ 
                            mb: 1, 
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                            fontSize: '0.875rem'
                        }}>
                            Execution Order
                        </Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={formData.executionOrder}
                                onChange={(e) => handleInputChange('executionOrder', e.target.value)}
                                sx={{
                                    borderRadius: 2,
                                    fontSize: '0.9rem',
                                }}
                            >
                                <MenuItem value="SEQUENTIAL">Sequential</MenuItem>
                                <MenuItem value="PARALLEL">Parallel</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    <Divider sx={{ my: 0.5 }} />

                    {/* Description */}
                    <Box>
                        <Typography variant="body2" sx={{ 
                            mb: 1, 
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                            fontSize: '0.875rem'
                        }}>
                            Description
                        </Typography>
                        <TextField
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            fullWidth
                            multiline
                            rows={3}
                            size="small"
                            placeholder="Describe what this suite contains... (optional)"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    fontSize: '0.9rem',
                                    '& fieldset': {
                                        borderColor: theme.palette.divider
                                    },
                                    '&:hover fieldset': {
                                        borderColor: theme.palette.primary.main
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: theme.palette.primary.main,
                                        borderWidth: 2
                                    }
                                }
                            }}
                        />
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ 
                p: 2.5,
                pt: 1.5,
                backgroundColor: '#fafbfc',
                borderTop: `1px solid ${theme.palette.divider}`,
                gap: 1.5
            }}>
                <Button 
                    onClick={handleClose} 
                    color="inherit"
                    size="small"
                    sx={{ 
                        borderRadius: 2,
                        px: 3,
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: theme.palette.text.secondary,
                        '&:hover': {
                            backgroundColor: theme.palette.grey[100]
                        }
                    }}
                >
                    Cancel
                </Button>
                <Button 
                    onClick={handleSave} 
                    variant="contained" 
                    startIcon={<SaveIcon />}
                    disabled={!formData.name.trim()}
                    size="small"
                    sx={{ 
                        borderRadius: 2,
                        px: 3,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 3px 8px rgba(103, 126, 234, 0.3)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                            boxShadow: '0 4px 12px rgba(103, 126, 234, 0.4)',
                            transform: 'translateY(-1px)'
                        },
                        '&:disabled': {
                            background: theme.palette.grey[300],
                            boxShadow: 'none',
                            transform: 'none'
                        },
                        transition: 'all 0.2s ease-in-out'
                    }}
                >
                    Create
                </Button>
            </DialogActions>
        </Dialog>
    );
}
