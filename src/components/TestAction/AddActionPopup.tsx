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
    Divider,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Paper,
    Card,
    CardContent,
    Slide,
    Fade
} from "@mui/material";
import {
    Close as CloseIcon,
    Add as AddIcon,
    Save as SaveIcon,
    Code as CodeIcon,
    PlayArrow as PlayIcon,
    Settings as SettingsIcon,
    Description as DescriptionIcon,
    Label as LabelIcon
} from "@mui/icons-material";
import { useState, forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import { TransitionProps } from '@mui/material/transitions';

// ✅ Smooth slide transition
const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface AddActionPopupProps {
    open: boolean;
    onClose: () => void;
    onSave: (actionData: ActionData) => void;
}

interface ActionData {
    name: string;
    description: string;
    category: string;
    actionType: string;
    parameters: string[];
    code: string;
}

export default function AddActionPopup({ open, onClose, onSave }: AddActionPopupProps) {
    const theme = useTheme();
    const [formData, setFormData] = useState<ActionData>({
        name: '',
        description: '',
        category: 'UI Actions',
        actionType: 'Click',
        parameters: [],
        code: ''
    });
    const [newParameter, setNewParameter] = useState('');

    const categories = ['UI Actions', 'API Actions', 'Database Actions', 'Validation Actions'];
    const actionTypes = ['Click', 'Type', 'Verify', 'Wait', 'Navigate', 'Custom'];

    const handleInputChange = (field: keyof ActionData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleAddParameter = () => {
        if (newParameter.trim() && !formData.parameters.includes(newParameter.trim())) {
            setFormData(prev => ({
                ...prev,
                parameters: [...prev.parameters, newParameter.trim()]
            }));
            setNewParameter('');
        }
    };

    const handleRemoveParameter = (paramToRemove: string) => {
        setFormData(prev => ({
            ...prev,
            parameters: prev.parameters.filter(param => param !== paramToRemove)
        }));
    };

    const handleSave = () => {
        if (!formData.name.trim()) {
            alert('Action name is required');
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
            category: 'UI Actions',
            actionType: 'Click',
            parameters: [],
            code: ''
        });
        setNewParameter('');
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose}
            maxWidth="lg"
            fullWidth
            TransitionComponent={Transition}
            keepMounted={false} // ✅ Better performance
            PaperProps={{
                sx: {
                    borderRadius: 4,
                    boxShadow: theme.shadows[24],
                    overflow: 'hidden',
                    background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
                    border: `1px solid ${theme.palette.divider}`,
                }
            }}
        >
            {/* Modern Header with Enhanced Design */}
            <DialogTitle 
                sx={{ 
                    m: 0, 
                    p: 0,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    position: 'relative',
                    borderBottom: `1px solid ${theme.palette.divider}`
                }}
            >
                <Box sx={{ p: 3, pr: 7 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                        <CodeIcon sx={{ fontSize: '1.5rem' }} />
                        <Typography variant="h4" component="div" sx={{ 
                            fontWeight: 600,
                            fontSize: '1.75rem'
                        }}>
                            Create Test Action
                        </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ 
                        opacity: 0.9,
                        fontSize: '0.95rem',
                        lineHeight: 1.4
                    }}>
                        Configure a new test action with parameters and validation rules
                    </Typography>
                </Box>
                
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
                    sx={{
                        position: 'absolute',
                        right: 16,
                        top: 16,
                        color: 'white',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        width: 42,
                        height: 42,
                        '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            transform: 'scale(1.05) rotate(90deg)'
                        },
                        transition: 'all 0.3s ease-in-out'
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 4, backgroundColor: '#fafafa' }}>
                <Grid container spacing={3}>
                    {/* Basic Information Section */}
                    <Grid item xs={12}>
                        <Card sx={{ 
                            mb: 2, 
                            boxShadow: 'none', 
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 3
                        }}>
                            <CardContent sx={{ pb: '16px !important' }}>
                                <Typography variant="h6" sx={{ 
                                    color: theme.palette.primary.main, 
                                    mb: 2,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontWeight: 600
                                }}>
                                    <CodeIcon fontSize="small" />
                                    Basic Information
                                </Typography>
                                
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Action Name"
                                            value={formData.name}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            fullWidth
                                            required
                                            variant="outlined"
                                            placeholder="e.g., Login Button Click"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2,
                                                    backgroundColor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <FormControl fullWidth>
                                            <InputLabel>Category</InputLabel>
                                            <Select
                                                value={formData.category}
                                                label="Category"
                                                onChange={(e) => handleInputChange('category', e.target.value)}
                                                sx={{ 
                                                    borderRadius: 2,
                                                    backgroundColor: 'white'
                                                }}
                                            >
                                                {categories.map((cat) => (
                                                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <FormControl fullWidth>
                                            <InputLabel>Action Type</InputLabel>
                                            <Select
                                                value={formData.actionType}
                                                label="Action Type"
                                                onChange={(e) => handleInputChange('actionType', e.target.value)}
                                                sx={{ 
                                                    borderRadius: 2,
                                                    backgroundColor: 'white'
                                                }}
                                            >
                                                {actionTypes.map((type) => (
                                                    <MenuItem key={type} value={type}>{type}</MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <TextField
                                            label="Description"
                                            value={formData.description}
                                            onChange={(e) => handleInputChange('description', e.target.value)}
                                            fullWidth
                                            multiline
                                            rows={3}
                                            variant="outlined"
                                            placeholder="Describe what this action does..."
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2,
                                                    backgroundColor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>



                    {/* Parameters Section */}
                    <Grid item xs={12}>
                        <Card sx={{ 
                            mb: 2, 
                            boxShadow: 'none', 
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 3
                        }}>
                            <CardContent sx={{ pb: '16px !important' }}>
                                <Typography variant="h6" sx={{ 
                                    color: theme.palette.primary.main, 
                                    mb: 2,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontWeight: 600
                                }}>
                                    <Box component="span" sx={{ 
                                        width: 6, 
                                        height: 6, 
                                        borderRadius: '50%', 
                                        backgroundColor: theme.palette.primary.main 
                                    }} />
                                    Parameters
                                </Typography>
                                
                                <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'flex-end' }}>
                                    <TextField
                                        label="Add Parameter"
                                        value={newParameter}
                                        onChange={(e) => setNewParameter(e.target.value)}
                                        placeholder="e.g., element_locator, text_value"
                                        size="small"
                                        sx={{ 
                                            flex: 1,
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                backgroundColor: 'white'
                                            }
                                        }}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                handleAddParameter();
                                            }
                                        }}
                                    />
                                    <Button
                                        onClick={handleAddParameter}
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        disabled={!newParameter.trim()}
                                        sx={{ 
                                            borderRadius: 2,
                                            px: 3,
                                            boxShadow: 'none',
                                            '&:hover': {
                                                boxShadow: theme.shadows[4]
                                            }
                                        }}
                                    >
                                        Add
                                    </Button>
                                </Box>

                                {/* Parameters Display */}
                                <Box sx={{ 
                                    mt: 2,
                                    p: 2, 
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: 2,
                                    border: `1px dashed ${theme.palette.divider}`,
                                    minHeight: 80
                                }}>
                                    {formData.parameters.length > 0 ? (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                            {formData.parameters.map((param, index) => (
                                                <Chip
                                                    key={index}
                                                    label={param}
                                                    onDelete={() => handleRemoveParameter(param)}
                                                    color="primary"
                                                    variant="filled"
                                                    sx={{
                                                        borderRadius: 2,
                                                        fontWeight: 500,
                                                        '& .MuiChip-deleteIcon': {
                                                            color: 'rgba(255, 255, 255, 0.7)',
                                                            '&:hover': {
                                                                color: 'white'
                                                            }
                                                        }
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                    ) : (
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center',
                                            height: '100%',
                                            opacity: 0.6
                                        }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ 
                                                fontStyle: 'italic',
                                                textAlign: 'center'
                                            }}>
                                                🏷️ No parameters added yet.<br />
                                                Add parameters that this action will accept.
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Implementation Code Section */}
                    <Grid item xs={12}>
                        <Card sx={{ 
                            boxShadow: 'none', 
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 3
                        }}>
                            <CardContent sx={{ pb: '16px !important' }}>
                                <Typography variant="h6" sx={{ 
                                    color: theme.palette.primary.main, 
                                    mb: 2,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontWeight: 600
                                }}>
                                    <CodeIcon fontSize="small" />
                                    Implementation Code
                                </Typography>
                                
                                <TextField
                                    label="Action Code"
                                    value={formData.code}
                                    onChange={(e) => handleInputChange('code', e.target.value)}
                                    fullWidth
                                    multiline
                                    rows={8}
                                    placeholder={`// Write your action implementation code here
function executeAction(${formData.parameters.length > 0 ? formData.parameters.join(', ') : 'params'}) {
    // Your code implementation
    // Available parameters: ${formData.parameters.length > 0 ? formData.parameters.join(', ') : 'none yet'}
    return result;
}`}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            fontFamily: 'Monaco, Consolas, "Courier New", monospace',
                                            fontSize: '0.9rem',
                                            backgroundColor: '#f8f9fa',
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
                                        },
                                        '& .MuiInputLabel-root': {
                                            color: theme.palette.text.secondary,
                                            fontWeight: 500
                                        }
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>

            {/* Enhanced Footer */}
            <DialogActions sx={{ 
                p: 3, 
                backgroundColor: 'white',
                borderTop: `1px solid ${theme.palette.divider}`,
                gap: 2,
                justifyContent: 'flex-end'
            }}>
                <Button 
                    onClick={handleClose} 
                    color="inherit"
                    variant="outlined"
                    sx={{ 
                        borderRadius: 3,
                        px: 4,
                        py: 1,
                        fontWeight: 500,
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.secondary,
                        '&:hover': {
                            borderColor: theme.palette.primary.main,
                            backgroundColor: 'rgba(103, 126, 234, 0.04)'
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
                    sx={{ 
                        borderRadius: 3,
                        px: 4,
                        py: 1,
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 4px 12px rgba(103, 126, 234, 0.3)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                            boxShadow: '0 6px 16px rgba(103, 126, 234, 0.4)',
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
                    Create Action
                </Button>
            </DialogActions>
        </Dialog>
    );
}

