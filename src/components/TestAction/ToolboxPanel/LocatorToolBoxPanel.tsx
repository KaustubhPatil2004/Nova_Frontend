import { deleteLocator, updateLocatorsByContext } from "@/api/locator.api";
import SearchBar from "@/components/common/SearchBar";
import { locatorData, Locators } from "@/types/testAction.types";
import { Add, Delete, Save } from "@mui/icons-material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, TextField, Tooltip, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface LocatorToolBoxPanelProps {
    locators: Locators;
}

export default function LocatorToolBoxPanel({ locators }: LocatorToolBoxPanelProps) {
    const searchFieldStyle = {
        minWidth: '150px',
        '& .MuiInputBase-root': {
            height: '35px', // Example height
            fontSize: '0.85rem',
        },
        fontSize: "0.75em",
        mt: 0.7
    }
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
        console.log("Checkbox clicked: ", isChecked, locatorId);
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
    }

    const deleteLocators = async (locatorName: string) => {
        console.log("Deleting locators: ", locatorName);
        console.log("Locators to be deleted: ", selectedLocators);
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
    }

    const saveLocators = async (locatorName: string) => {
        console.log("Saving locators: ", locatorName);
        const updatedLocator = searchedLocators.find(loc => loc.locatorName === locatorName);
        console.log("Locators to be saved: ", updatedLocator);
        try{
            const response = await updateLocatorsByContext(locators.context, updatedLocator!);
            console.log("Locators updated successfully: ", response);
            if(response.data.success){
                toast.success("Locators updated successfully");
            }else{
                toast.error("Failed to update locators");
            }
        }catch(error){
            toast.error("An error occurred while updating locators");
        }
    }

    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const query = event.target.value.toLowerCase();
        console.log("Searching locators with query: ", query);
        const source = locators?.locators || [];
        const searchResult = source.filter(locatorGroup =>
            locatorGroup.locatorName.toLowerCase().includes(query)
        );
        setSearchedLocators(searchResult);
    }

    const handleLocatorChange = (locatorIndex: number, locIndex: number, newValue: string) => {
        console.log("Locator changed");
        setSearchedLocators(prev => {
            const updated = [...prev];
            updated[locatorIndex].locators[locIndex].locator = newValue;
            return updated;
        });
    }

    const handleAddCustomLocator = (locatorName: string, customLocator: string, index: number) => {
        console.log("Adding custom locator: ", locatorName, customLocator, index);
        console.log("Before adding, searchedLocators: ", searchedLocators.find(loc => loc.locatorName === locatorName));
        setSearchedLocators(prev => {
            const updated = [...prev];
            const locatorGroupIndex = updated.findIndex(loc => loc.locatorName === locatorName);
            if (locatorGroupIndex > -1) {
                const locatorGroup = updated[locatorGroupIndex];

                // Check if this exact locator already exists
                const isDuplicate = locatorGroup.locators.some(
                    loc => loc.type === 'custom' && loc.locator === customLocator
                );

                if (!isDuplicate) {
                    updated[locatorGroupIndex].locators.splice(index, 0, {
                        type: 'custom',
                        locator: customLocator
                    });
                } else {
                    console.warn("Duplicate locator detected, skipping addition");
                }
            }
            return updated;
        });
        console.log("After adding, searchedLocators: ", searchedLocators.find(loc => loc.locatorName === locatorName));
    }

    const handleDeleteLocator = async (locatorName: string) => {
        console.log("Deleting entire locator group: ", locatorName);
        try{
            const response = await deleteLocator(locators.context, locatorName);
            console.log("Locator group deleted successfully: ", response);
            if(response.data.success){
                toast.success("Locator group deleted successfully");
                setSearchedLocators(prev => prev.filter(loc => loc.locatorName !== locatorName));
            }else{
                toast.error("Failed to delete locator group");
            }
        }catch(error){
            toast.error("An error occurred while deleting locator group");
        }
    }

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
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
            }}
        >
            <SearchBar
                placeholder="Search Locators..."
                sx={searchFieldStyle}
                onChange={handleSearch}
            />
            {searchedLocators && searchedLocators.map((locator, index) => (
                <Accordion
                    key={index}
                    slotProps={{ transition: { unmountOnExit: true } }}
                    sx={{ marginTop: "10px" }}
                >
                    <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        id="panel-header"
                        aria-controls="panel-content"
                    >
                        <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} width={"100%"}>
                            <Box display={"flex"} flexDirection={"row"} justifyContent={"space-between"} width={"100%"}>
                                <Typography component="span">{locator.locatorName} ({locator.locators ? locator.locators.length : 0})</Typography>
                            </Box>
                            <IconButton
                                size="small"
                                onClick={(e) => handleDeleteClick(locator.locatorName, e)}
                                sx={{
                                    transition: 'all 0.2s ease',
                                    ":hover":{
                                        backgroundColor: "rgba(255,0,0,0.1)"
                                    }
                                }}
                            >
                                <Delete 
                                    fontSize="small" 
                                    sx={{
                                        transition: 'color 0.2s ease',
                                        ":hover": {
                                            color: "red"
                                        }
                                    }} 
                                />
                            </IconButton>
                        </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Divider />
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.5,
                                mt: 1
                            }}
                        >
                            {/* Header Row */}
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: '40px 100px 1fr',
                                    gap: 1,
                                    px: 1,
                                    py: 0.5,
                                    backgroundColor: 'grey.50',
                                    borderRadius: 1,
                                    alignItems: 'center'
                                }}
                            >
                                <Typography variant="caption" fontWeight={600}>#</Typography>
                                <Typography variant="caption" fontWeight={600}>Type</Typography>
                                <Typography variant="caption" fontWeight={600}>Locator</Typography>
                            </Box>

                            {/* Data Rows */}
                            {locator.locators && locator.locators.map((loc, idx) => (
                                <Box
                                    key={`${locator.locatorName}-${idx}-${loc.locator}`}
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: '40px 100px 1fr',
                                        gap: 1,
                                        px: 1,
                                        py: 1,
                                        alignItems: 'center',
                                        backgroundColor: idx % 2 === 0 ? 'transparent' : 'grey.50',
                                        borderRadius: 1,
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            backgroundColor: 'primary.50',
                                            boxShadow: 1,
                                            transform: 'translateX(4px)'
                                        }
                                    }}
                                >
                                    {/* Checkbox */}
                                    <Checkbox
                                        size="small"
                                        value={idx}
                                        onChange={(e) => handleCheckboxClick(e.target.checked, idx)}
                                        sx={{ padding: 0 }}
                                    />

                                    {/* Type Badge */}
                                    <Chip
                                        label={loc.type}
                                        size="small"
                                        color={
                                            loc.type === 'data-testid' ? 'success' :
                                                loc.type === 'text' ? 'info' :
                                                    loc.type === 'class' ? 'default' :
                                                        loc.type === 'parent' ? 'warning' :
                                                            'secondary'
                                        }
                                        sx={{
                                            fontSize: '0.7rem',
                                            height: '22px',
                                            fontWeight: 500
                                        }}
                                    />

                                    {/* Locator String with Tooltip */}
                                    <Tooltip title={loc.locator} placement="top" arrow>
                                        <TextField
                                            key={`${locator.locatorName}-${idx}-${loc.locator}`}
                                            defaultValue={loc.locator}
                                            variant="outlined"
                                            size="small"
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    fontSize: '0.75rem',
                                                    fontFamily: 'monospace',
                                                    backgroundColor: 'background.paper',
                                                    '& .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: 'grey.300'
                                                    },
                                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: 'primary.main'
                                                    }
                                                }
                                            }}
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    padding: '6px 8px',
                                                    textOverflow: 'ellipsis',
                                                    cursor: 'pointer'
                                                }
                                            }}
                                            onBlur={(e) => { handleLocatorChange(index, idx, e.target.value) }}
                                        />
                                    </Tooltip>
                                </Box>
                            ))}
                        </Box>
                        <Box
                            mt={2}
                            sx={{
                                borderTop: '1px solid',
                                borderColor: 'divider',
                                pt: 1.5,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1.5
                            }}
                        >
                            {/* Add Custom Locator Section */}
                            <AddCustomLocatorSection
                                onAdd={(customLocator: string, index: number) => {
                                    handleAddCustomLocator(locator.locatorName, customLocator, index);
                                }}
                            />

                            {/* Action Buttons */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: 1,
                                    alignItems: 'center'
                                }}
                            >
                                <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>
                                    {selectedLocators.length > 0 ? `${selectedLocators.length} selected` : 'No selection'}
                                </Typography>

                                <Tooltip title="Save all changes to this locator group">
                                    <IconButton
                                        onClick={() => { saveLocators(locator.locatorName) }}
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'primary.main',
                                            color: 'primary.main',
                                            '&:hover': {
                                                bgcolor: 'primary.dark',
                                                borderColor: 'primary.dark',
                                                color: "white"
                                            }
                                        }}
                                        size="small"
                                    >
                                        <Save fontSize="small" />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Delete selected locators">
                                    <IconButton
                                        onClick={() => { deleteLocators(locator.locatorName) }}
                                        disabled={selectedLocators.length === 0}
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'error.main',
                                            color: 'error.main',
                                            '&:hover': {
                                                bgcolor: 'error.light',
                                                borderColor: 'error.dark',
                                                color: "white"
                                            },
                                            '&.Mui-disabled': {
                                                borderColor: 'grey.300',
                                                color: 'grey.400'
                                            }
                                        }}
                                        size="small"
                                    >
                                        <Delete fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                    </AccordionDetails>
                </Accordion>
            ))}

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog.open} onClose={handleCancelDelete}>
                <DialogTitle>Delete Locator Group</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        Are you sure you want to delete{" "}
                        <strong>"{deleteDialog.locatorName}"</strong>?
                    </Typography>
                    <Typography variant="body2" color="warning.main">
                        ⚠️ Warning: This action cannot be undone. If this locator is used in any test action, it may cause failures.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={handleConfirmDelete}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export function AddCustomLocatorSection({ onAdd }: { onAdd: (customLocator: string, index: number) => void }) {
    const [customLocator, setCustomLocator] = useState<string>('');
    const [index, setIndex] = useState<number>(0);
    const handleAdd = () => {
        if (!customLocator.trim()) return; // Prevent empty additions

        onAdd(customLocator, index);

        // Clear inputs after adding
        setCustomLocator('');
        setIndex(0);
    };
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                backgroundColor: 'grey.50',
                p: 1,
                borderRadius: 1
            }}
        >
            <Typography variant="caption" fontWeight={600} sx={{ minWidth: '80px' }}>
                Add Custom:
            </Typography>
            <TextField
                value={customLocator}
                size="small"
                placeholder="Enter custom locator (e.g., //div[@id='main'])"
                sx={{
                    flex: 1,
                    '& .MuiInputBase-input': {
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        padding: '6px 10px'
                    }
                }}
                onChange={(e) => { setCustomLocator(e.target.value) }}
            />
            <TextField
                value={index}
                size="small"
                type="number"
                placeholder="Index"
                sx={{
                    width: '80px',
                    '& .MuiInputBase-input': {
                        fontSize: '0.8rem',
                        padding: '6px 10px'
                    }
                }}
                onChange={(e) => { setIndex(Number(e.target.value)) }}
            />
            <Tooltip title="Add Custom Locator">
                <IconButton
                    onClick={() => { handleAdd(); }}
                    sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        '&:hover': {
                            bgcolor: 'primary.dark'
                        }
                    }}
                    size="small"
                >
                    <Add fontSize="small" />
                </IconButton>
            </Tooltip>
        </Box>
    );
}
