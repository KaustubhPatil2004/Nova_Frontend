import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    IconButton,
    Slide,
    Checkbox,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    InputAdornment,
    Chip
} from "@mui/material";
import {
    Close as CloseIcon,
    Add as AddIcon,
    Search as SearchIcon
} from "@mui/icons-material";
import { useState, forwardRef, useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import { TransitionProps } from '@mui/material/transitions';
import { TestCaseData } from "@/types/testCase.types";

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface AddTestCaseToSuiteModalProps {
    open: boolean;
    onClose: () => void;
    onAdd: (selectedTestCases: TestCaseData[]) => void;
    availableTestCases: TestCaseData[];
}

export default function AddTestCaseToSuiteModal({ 
    open, 
    onClose, 
    onAdd,
    availableTestCases 
}: AddTestCaseToSuiteModalProps) {
    const theme = useTheme();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');

    const filteredTestCases = useMemo(() => {
        if (!searchTerm) return availableTestCases;
        const term = searchTerm.toLowerCase();
        return availableTestCases.filter(tc => 
            tc.testName.toLowerCase().includes(term) ||
            tc.testId.toLowerCase().includes(term)
        );
    }, [availableTestCases, searchTerm]);

    const handleToggle = (id: string) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        if (selectedIds.size === filteredTestCases.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredTestCases.map(tc => tc._id)));
        }
    };

    const handleAdd = () => {
        const selectedTestCases = availableTestCases.filter(tc => selectedIds.has(tc._id));
        onAdd(selectedTestCases);
        handleReset();
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const handleReset = () => {
        setSelectedIds(new Set());
        setSearchTerm('');
    };

    const getStatusChipColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE': return 'success';
            case 'INACTIVE': return 'default';
            case 'DRAFT': return 'warning';
            default: return 'default';
        }
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose}
            maxWidth="md"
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
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    color: 'white',
                    p: 2.5,
                    position: 'relative'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <AddIcon sx={{ fontSize: '1.4rem' }} />
                    <Typography variant="h6" sx={{ 
                        fontWeight: 600,
                        fontSize: '1.1rem'
                    }}>
                        Add Workflows to Suite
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
                {/* Search */}
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Search workflows..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ mb: 2 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" />
                            </InputAdornment>
                        )
                    }}
                />

                {/* Selection info */}
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {selectedIds.size} of {filteredTestCases.length} workflow(s) selected
                </Typography>

                {availableTestCases.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">
                            No workflows available to add. All workflows are already in this suite.
                        </Typography>
                    </Box>
                ) : filteredTestCases.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">
                            No workflows match your search.
                        </Typography>
                    </Box>
                ) : (
                    <TableContainer sx={{ maxHeight: 400 }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            indeterminate={selectedIds.size > 0 && selectedIds.size < filteredTestCases.length}
                                            checked={selectedIds.size === filteredTestCases.length && filteredTestCases.length > 0}
                                            onChange={handleSelectAll}
                                        />
                                    </TableCell>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Created At</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredTestCases.map((tc) => (
                                    <TableRow 
                                        key={tc._id} 
                                        hover 
                                        onClick={() => handleToggle(tc._id)}
                                        sx={{ cursor: 'pointer' }}
                                    >
                                        <TableCell padding="checkbox">
                                            <Checkbox checked={selectedIds.has(tc._id)} />
                                        </TableCell>
                                        <TableCell>{tc.testName}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={tc.status} 
                                                size="small" 
                                                color={getStatusChipColor(tc.status)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(tc.createdAt).toLocaleDateString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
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
                    variant="outlined"
                    size="small"
                    sx={{
                        borderRadius: 2,
                        px: 3,
                        fontSize: '0.875rem',
                        fontWeight: 500,
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleAdd}
                    variant="contained"
                    startIcon={<AddIcon />}
                    disabled={selectedIds.size === 0}
                    size="small"
                    sx={{
                        borderRadius: 2,
                        px: 3,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: theme.palette.primary.contrastText,
                        '& .MuiButton-startIcon': { color: theme.palette.primary.contrastText },
                        // Disabled: keep the NOVA blue, dim via opacity, keep text/icon readable.
                        '&.Mui-disabled': {
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.contrastText,
                            opacity: 0.6,
                        },
                    }}
                >
                    Add Selected ({selectedIds.size})
                </Button>
            </DialogActions>
        </Dialog>
    );
}
