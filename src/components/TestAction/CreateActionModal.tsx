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
    Divider
} from "@mui/material";
import {
    Close as CloseIcon,
    Add as AddIcon,
    Save as SaveIcon,
    Code as CodeIcon
} from "@mui/icons-material";
import { useState, forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import { TransitionProps } from '@mui/material/transitions';
import SearchableDropdown from '../common/SearchableDropdown';
import { contextOption } from '../../types/context.types';

// Smooth slide transition
const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface CreateActionModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (actionData: ActionFormData) => void;
    contextData: contextOption[];
    onAddNewContext?: (contextName:string) => void;
}

export interface ActionFormData {
    actionName: string;
    context: contextOption | null;
    description: string;
}
export default function CreateActionModal({ 
    open, 
    onClose, 
    onSave, 
    contextData,
    onAddNewContext 
}: CreateActionModalProps) {
    const theme = useTheme();
    const [formData, setFormData] = useState<ActionFormData>({
        actionName: '',
        context: null,
        description: ''
    });
    
    // ✅ Track custom input that doesn't match existing options
    const [customContextInput, setCustomContextInput] = useState('');
    const [showNewButton, setShowNewButton] = useState(false);
    
    const contextOptions: contextOption[] = contextData.map(ctx => ({
        id: ctx.id,
        label: ctx.label
    }));

    const handleInputChange = (field: keyof ActionFormData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleContextSelect = (option: contextOption | null) => {
        setFormData(prev => ({
            ...prev,
            context: option
        }));
        
        // Hide new button when valid option is selected
        setShowNewButton(false);
    };

    // ✅ Handle custom input from SearchableDropdown
    const handleCustomContextInput = (inputValue: string) => {
        setCustomContextInput(inputValue);
        
        // Check if input matches any existing context
        const matchExists = contextOptions.some(ctx => 
            ctx.label.toLowerCase() === inputValue.toLowerCase()
        );
        
        // Show "New" button only if input doesn't match existing data and has content
        setShowNewButton(inputValue.trim() !== '' && !matchExists);
    };

    const handleSave = () => {
        if (!formData.actionName.trim()) {
            alert('Action name is required');
            return;
        }
        if (!formData.context) {
            alert('Context is required');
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
            actionName: '',
            context: null,
            description: ''
        });
        setCustomContextInput('');
        setShowNewButton(false);
    };

    // ✅ Handle "New" button click with custom input
    const handleAddNewContext = () => {
        if (customContextInput.trim() && onAddNewContext) {
            onAddNewContext(customContextInput.trim());
            
            // Create and select the new context
            const newContext: contextOption = {
                id: ``,
                label: customContextInput.trim()
            };
            
            handleContextSelect(newContext);
            setCustomContextInput('');
            setShowNewButton(false);
        }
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
            {/* Header remains the same */}
            <DialogTitle 
                sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    p: 2.5,
                    position: 'relative'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <CodeIcon sx={{ fontSize: '1.4rem' }} />
                    <Typography variant="h6" sx={{ 
                        fontWeight: 600,
                        fontSize: '1.1rem'
                    }}>
                        Create Test Action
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
                    {/* Action Name - remains the same */}
                    <Box>
                        <Typography variant="body2" sx={{ 
                            mb: 1, 
                            mt: 1,
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                            fontSize: '0.875rem'
                        }}>
                            Action Name *
                        </Typography>
                        <TextField
                            value={formData.actionName}
                            onChange={(e) => handleInputChange('actionName', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="Enter action name..."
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

                    {/* ✅ Updated Context section */}
                    <Box>
                        <Typography variant="body2" sx={{ 
                            mb: 1, 
                            fontWeight: 500,
                            color: theme.palette.text.primary,
                            fontSize: '0.875rem'
                        }}>
                            Context *
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Box sx={{ flex: 1 }}>
                                <SearchableDropdown
                                    data={contextOptions}
                                    label="Context*"
                                    onSelect={handleContextSelect}
                                    allowCustomValue={true}
                                    onCustomInput={handleCustomContextInput} // ✅ Track custom input
                                />
                            </Box>
                            {/* ✅ Show "New" button only when there's unmatched custom input */}
                            {showNewButton && (
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<AddIcon />}
                                    onMouseDown={(e) => {
                                        e.preventDefault(); // Prevent blur from firing first
                                        handleAddNewContext();
                                    }}
                                    sx={{
                                        borderRadius: 2,
                                        px: 2,
                                        fontSize: '0.8rem',
                                        minWidth: 'auto',
                                        borderColor: theme.palette.success.main,
                                        color: theme.palette.success.main,
                                        '&:hover': {
                                            backgroundColor: theme.palette.success.main,
                                            color: 'white',
                                            transform: 'scale(1.05)'
                                        },
                                        transition: 'all 0.2s ease-in-out'
                                    }}
                                >
                                    New
                                </Button>
                            )}
                        </Box>
                        {/* ✅ Show preview of what will be created */}
                        {showNewButton && (
                            <Typography variant="caption" sx={{ 
                                mt: 0.5,
                                color: theme.palette.success.main,
                                fontSize: '0.75rem',
                                fontStyle: 'italic'
                            }}>
                                Click "New" to create context: "{customContextInput}"
                            </Typography>
                        )}
                    </Box>

                    <Divider sx={{ my: 0.5 }} />

                    {/* Description - remains the same */}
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
                            placeholder="Describe what this action does... (optional)"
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

            {/* Footer remains the same */}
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
                    disabled={!formData.actionName.trim() || !formData.context}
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