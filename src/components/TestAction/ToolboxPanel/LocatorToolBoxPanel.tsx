import { deleteLocator, updateLocatorsByContext } from "@/api/locator.api";
import { locatorData, Locators } from "@/types/testAction.types";
import { Add, Delete, Save } from "@mui/icons-material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Tooltip, Typography, InputAdornment } from "@mui/material";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface LocatorToolBoxPanelProps {
    locators: Locators;
    onLocatorDelete?: () => void;
}

export default function LocatorToolBoxPanel({ locators, onLocatorDelete }: LocatorToolBoxPanelProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedLocators, setSelectedLocators] = useState<number[]>([]);
    const [searchedLocators, setSearchedLocators] = useState<locatorData[]>(locators?.locators || []);
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        locatorName: string | null;
    }>({ open: false, locatorName: null });

    useEffect(() => {
        setSearchedLocators(locators?.locators || []);
    }, [locators]);

    const handleCheckboxClick = (isChecked: boolean, locatorId: number) => {
        if (isChecked) {
            setSelectedLocators(prev => [...prev, locatorId]);
        } else {
            if (selectedLocators.length === 0) return;
            const index = selectedLocators.indexOf(locatorId);
            if (index > -1) {
                setSelectedLocators(prev => {
                    const updated = [...prev];
                    updated.splice(index, 1);
                    return updated;
                });
            }
        }
    };

    const deleteLocators = async (locatorName: string) => {
        setSearchedLocators(prev => {
            const updated = prev.map(loc => {
                if (loc.locatorName === locatorName) {
                    return {
                        ...loc,
                        locators: loc.locators.filter((_, idx) => !selectedLocators.includes(idx))
                    };
                }
                return loc;
            });
            return updated;
        });
        setSelectedLocators([]);
    };

    const saveLocators = async (locatorName: string) => {
        const updatedLocator = searchedLocators.find(loc => loc.locatorName === locatorName);
        try {
            const response = await updateLocatorsByContext(locators.context, updatedLocator!);
            if (response.data.success) {
                toast.success("Locators updated successfully");
            } else {
                toast.error("Failed to update locators");
            }
        } catch (error) {
            toast.error("An error occurred while updating locators");
        }
    };

    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const query = event.target.value;
        setSearchQuery(query);
        const source = locators?.locators || [];
        const searchResult = source.filter(locatorGroup =>
            locatorGroup.locatorName.toLowerCase().includes(query.toLowerCase())
        );
        setSearchedLocators(searchResult);
    };

    const handleClearSearch = () => {
        setSearchQuery("");
        setSearchedLocators(locators?.locators || []);
    };

    const handleLocatorChange = (locatorIndex: number, locIndex: number, newValue: string) => {
        setSearchedLocators(prev => {
            const updated = [...prev];
            updated[locatorIndex].locators[locIndex].locator = newValue;
            return updated;
        });
    };

    const handleAddCustomLocator = (locatorName: string, customLocator: string, index: number) => {
        setSearchedLocators(prev => {
            const updated = [...prev];
            const locatorGroupIndex = updated.findIndex(loc => loc.locatorName === locatorName);
            if (locatorGroupIndex > -1) {
                const locatorGroup = updated[locatorGroupIndex];
                const isDuplicate = locatorGroup.locators.some(
                    loc => loc.type === 'custom' && loc.locator === customLocator
                );

                if (!isDuplicate) {
                    updated[locatorGroupIndex].locators.splice(index, 0, {
                        type: 'custom',
                        locator: customLocator
                    });
                }
            }
            return updated;
        });
    };

    const handleDeleteLocator = async (locatorName: string) => {
        try {
            const response = await deleteLocator(locators.context, locatorName);
            if (response.data.success) {
                toast.success("Locator group deleted successfully");
                setSearchedLocators(prev => prev.filter(loc => loc.locatorName !== locatorName));
                
                // ✅ TRIGGER THE LIVE PARENT RE-FETCH INSTANTLY AFTER MONGODB PURGE SUCCESS
                if (onLocatorDelete) {
                    console.log("[ISE Live-Sync] Deletion complete, signaling parent view context to re-fetch.");
                    onLocatorDelete();
                }
            } else {
                toast.error("Failed to delete locator group");
            }
        } catch (error) {
            toast.error("An error occurred while deleting locator group");
        }
    };

    const handleDeleteClick = (locatorName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setDeleteDialog({ open: true, locatorName });
    };

    const handleCancelDelete = () => {
        setDeleteDialog({ open: false, locatorName: null });
    };

    const handleConfirmDelete = async () => {
        if (!deleteDialog.locatorName) return;
        await handleDeleteLocator(deleteDialog.locatorName);
        handleCancelDelete();
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
            {/* FIXED: Replaced legacy `<SearchBar>` wrapper with a highly custom, unified micro-input toolbar block */}
            <TextField
                placeholder="Search Locators..."
                variant="outlined"
                fullWidth
                size="small"
                value={searchQuery}
                onChange={handleSearch}
                sx={{
                    mb: 1,
                    mt: 0.5,
                    '& .MuiInputBase-root': {
                        height: '34px',
                        fontSize: '0.825rem',
                        fontFamily: 'monospace',
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        transition: 'all 0.15s ease-in-out',
                        paddingLeft: '8px',
                        '&:hover': { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' },
                        '&.Mui-focused': { backgroundColor: '#fff', borderColor: '#2563eb', boxShadow: '0 0 0 2px rgba(37, 99, 235, 0.15)' }
                    },
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
                }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start" sx={{ color: '#64748b', mr: 0.5 }}>
                            <SearchIcon sx={{ fontSize: '1.05rem' }} />
                        </InputAdornment>
                    ),
                    endAdornment: searchQuery && (
                        <InputAdornment position="end">
                            <IconButton size="small" onClick={handleClearSearch} edge="end" sx={{ color: '#64748b', p: '2px' }}>
                                <ClearIcon sx={{ fontSize: '0.95rem' }} />
                            </IconButton>
                        </InputAdornment>
                    )
                }}
            />

            {/* Accordion Display Content Area */}
            <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
                {searchedLocators && searchedLocators.map((locator, index) => (
                    <Accordion
                        key={index}
                        slotProps={{ transition: { unmountOnExit: true } }}
                        sx={{ 
                            boxShadow: 'none', 
                            border: '1px solid #e2e8f0', 
                            borderRadius: '6px !important', 
                            mb: 1,
                            '&::before': { display: 'none' }
                        }}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.2rem' }} />}>
                            <Box display="flex" flexDirection="row" justifyContent="space-between" alignItems="center" width="100%" sx={{ pr: 1 }}>
                                <Typography sx={{ fontSize: '0.825rem', fontWeight: 600, color: '#1e293b', fontFamily: 'monospace' }}>
                                    {locator.locatorName} ({locator.locators ? locator.locators.length : 0})
                                </Typography>
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={(e) => handleDeleteClick(locator.locatorName, e)}
                                    sx={{ p: '4px', '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.08)' } }}
                                >
                                    <Delete sx={{ fontSize: 18 }} />
                                </IconButton>
                            </Box>
                        </AccordionSummary>
                        
                        <AccordionDetails sx={{ p: 1.5, pt: 0, borderTop: '1px solid #f1f5f9' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '30px 90px 1fr', gap: 1, px: 1, py: 0.5, backgroundColor: '#f8fafc', borderRadius: '4px', alignItems: 'center' }}>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>#</Typography>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>Type</Typography>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>Locator</Typography>
                                </Box>

                                {locator.locators && locator.locators.map((loc, idx) => (
                                    <Box
                                        key={`${locator.locatorName}-${idx}-${loc.locator}`}
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: '30px 90px 1fr',
                                            gap: 1,
                                            px: 1,
                                            py: 0.5,
                                            alignItems: 'center',
                                            backgroundColor: idx % 2 === 0 ? 'transparent' : '#f8fafc',
                                            borderRadius: '4px',
                                            '&:hover': { backgroundColor: '#f1f5f9' }
                                        }}
                                    >
                                        <Checkbox
                                            size="small"
                                            checked={selectedLocators.includes(idx)}
                                            onChange={(e) => handleCheckboxClick(e.target.checked, idx)}
                                            sx={{ p: 0, color: '#cbd5e1', '&.Mui-checked': { color: '#2563eb' } }}
                                        />
                                        
                                        <Chip
                                            label={loc.type || 'custom'}
                                            size="small"
                                            sx={{
                                                height: '18px',
                                                fontSize: '0.65rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                backgroundColor: loc.type === 'data-testid' ? '#dcfce7' : '#dbeafe',
                                                color: loc.type === 'data-testid' ? '#15803d' : '#1e40af',
                                                borderRadius: '4px'
                                            }}
                                        />

                                        <Tooltip title={loc.locator} placement="top" arrow>
                                            <TextField
                                                defaultValue={loc.locator}
                                                variant="outlined"
                                                size="small"
                                                fullWidth
                                                InputProps={{
                                                    sx: {
                                                        fontSize: '0.75rem',
                                                        fontFamily: 'monospace',
                                                        height: '26px',
                                                        backgroundColor: '#fff',
                                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
                                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' }
                                                    }
                                                }}
                                                sx={{ '& .MuiInputBase-input': { padding: '4px 6px', textOverflow: 'ellipsis' } }}
                                                onBlur={(e) => { handleLocatorChange(index, idx, e.target.value) }}
                                            />
                                        </Tooltip>
                                    </Box>
                                ))}
                            </Box>

                            <Box sx={{ borderTop: '1px solid #e2e8f0', mt: 1.5, pt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <AddCustomLocatorSection
                                    onAdd={(customLocator: string, index: number) => {
                                        handleAddCustomLocator(locator.locatorName, customLocator, index);
                                    }}
                                />

                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, alignItems: 'center' }}>
                                    <Typography variant="caption" sx={{ color: '#94a3b8', mr: 'auto', fontSize: '0.7rem' }}>
                                        {selectedLocators.length > 0 ? `${selectedLocators.length} selected` : 'No selection'}
                                    </Typography>

                                    <Tooltip title="Save modifications">
                                        <IconButton
                                            onClick={() => { saveLocators(locator.locatorName) }}
                                            sx={{ border: '1px solid #2563eb', color: '#2563eb', p: '4px', '&:hover': { bgcolor: '#2563eb', color: '#fff' } }}
                                            size="small"
                                        >
                                            <Save sx={{ fontSize: '1rem' }} />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Delete selections">
                                        <IconButton
                                            onClick={() => { deleteLocators(locator.locatorName) }}
                                            disabled={selectedLocators.length === 0}
                                            sx={{ 
                                                border: '1px solid #ef4444', 
                                                color: '#ef4444', 
                                                p: '4px', 
                                                '&:hover': { bgcolor: '#ef4444', color: '#fff' },
                                                '&.Mui-disabled': { borderColor: '#e2e8f0', color: '#cbd5e1' }
                                            }}
                                            size="small"
                                        >
                                            <Delete sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Box>

            <Dialog open={deleteDialog.open} onClose={handleCancelDelete}>
                <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem' }}>Delete Locator Group</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 1, color: '#475569' }}>
                        Are you sure you want to delete locator group <strong>"{deleteDialog.locatorName}"</strong>?
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#b45309', fontWeight: 500, fontSize: '0.75rem', backgroundColor: '#fffbeb', p: 1, borderRadius: '6px', border: '1px solid #fef3c7' }}>
                        ⚠️ Warning: This action cannot be undone. Removing it might compromise dependent actions.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 0 }}>
                    <Button onClick={handleCancelDelete} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={handleConfirmDelete} sx={{ textTransform: 'none', boxShadow: 'none' }}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export function AddCustomLocatorSection({ onAdd }: { onAdd: (customLocator: string, index: number) => void }) {
    const [customLocator, setCustomLocator] = useState<string>('');
    const [index, setIndex] = useState<number>(0);

    const handleAdd = () => {
        if (!customLocator.trim()) return;
        onAdd(customLocator, index);
        setCustomLocator('');
        setIndex(0);
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, backgroundColor: '#f8fafc', p: 1, borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', minWidth: '70px' }}>
                Add Custom:
            </Typography>
            <TextField
                value={customLocator}
                size="small"
                placeholder="Selector (e.g., //button[@id='submit'])"
                sx={{
                    flex: 1,
                    '& .MuiInputBase-root': { height: '26px', fontSize: '0.75rem', fontFamily: 'monospace', backgroundColor: '#fff' }
                }}
                onChange={(e) => { setCustomLocator(e.target.value) }}
            />
            <TextField
                value={index}
                size="small"
                type="number"
                placeholder="Idx"
                sx={{
                    width: '60px',
                    '& .MuiInputBase-root': { height: '26px', fontSize: '0.75rem', backgroundColor: '#fff' }
                }}
                onChange={(e) => { setIndex(Number(e.target.value)) }}
            />
            <Tooltip title="Add Custom Locator">
                <IconButton
                    onClick={handleAdd}
                    sx={{ bgcolor: '#2563eb', color: 'white', p: '4px', '&:hover': { bgcolor: '#1d4ed8' } }}
                    size="small"
                >
                    <Add sx={{ fontSize: '1rem' }} />
                </IconButton>
            </Tooltip>
        </Box>
    );
}