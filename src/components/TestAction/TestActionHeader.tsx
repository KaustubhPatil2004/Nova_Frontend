import { Box, IconButton, Tooltip } from "@mui/material";
import SearchableDropdown from "../common/SearchableDropdown";
import { useEffect, useState } from "react";
import { getAllContexts, saveContext } from "@/api/context.api";
import { contextOption } from "@/types/context.types";
import SearchBar from "../common/SearchBar";
import { Add as AddIcon } from '@mui/icons-material';
import CreateActionModal, { ActionFormData } from "./CreateActionModal";
import { createAction } from "@/api/testAction.api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

interface props {
    searchOnchange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSelectContext: (option: contextOption | null) => void;
}

export default function TestActionHeader({ searchOnchange, onSelectContext }: props) {
    const [contextData, setContextData] = useState<contextOption[]>([
        { label: 'No Context Available', id: '' }
    ]);
    const [actionContext, setActionContext] = useState<contextOption>(); 
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [searchValue, setSearchValue] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchContexts() {
            try {
                const response = await getAllContexts();
                const contexts = response.data.data;
                const formattedData = contexts.map((context) => ({
                    label: context.name,
                    id: context._id,
                }));
                setContextData(formattedData);
            } catch (error) {
                console.error("Error fetching contexts:", error);
            }
        }
        fetchContexts();
    }, []);

    const showAddActionPopup = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleInternalSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(event.target.value);
        if (searchOnchange) {
            searchOnchange(event);
        }
    };

    const handleClearSearch = () => {
        setSearchValue("");
        if (searchOnchange) {
            const dummyEvent = {
                target: { value: '' }
            } as React.ChangeEvent<HTMLInputElement>;
            searchOnchange(dummyEvent);
        }
    };

    const handleSaveAction = async (actionData: ActionFormData) => {
        if(actionData.context?.id) {
            setActionContext(actionData.context);
        }
        
        const activeContextLabel = actionContext?.id ? actionContext?.label : actionData.context?.label;
        const activeContextId = actionContext?.id ? actionContext?.id : actionData.context?.id;
        
        if (!activeContextId && !activeContextLabel) {
            console.error("No context selected for the action.");
            toast.error("Please select or add a context first.");
            return;
        }

        const response = await createAction({
            actionName: actionData.actionName,
            context: activeContextLabel || '',
            description: actionData.description
        });

        if (response.status !== 201) {
            console.error("Error creating action:", response);
            toast.error('Failed to create action: ' + response.data.message);
            return;
        }

        toast.success('Action created successfully!', { position: "top-right", autoClose: 3000 });
        setIsModalOpen(false);
        navigate(`/test-actions/${response.data.id}`);
    };

    const handleAddNewContext = async (contextName: string) => {
        if (!contextName) return;
        const newContextOption: contextOption | string = await saveContext(contextName);
        if (typeof newContextOption === 'string') {
            console.error("Error saving context:", newContextOption);
            return;
        }
        setActionContext(newContextOption);
        setContextData(prev => [...prev, newContextOption]);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'row',
                gap: 2,
                width: '100%',
                backgroundColor: 'transparent'
            }}
        >
            {/* Column 1: Enhanced Context Selector Dropdown */}
            <Box 
                sx={{ 
                    width: '260px', 
                    flexShrink: 0,
                    // FIXED: Re-balanced internal baseline alignments to keep labels from getting clipped off by the borders
                    '& .MuiOutlinedInput-root': {
                        height: '35px',
                        borderRadius: '6px !important',
                        fontFamily: 'Segoe UI',
                        fontSize: '0.875rem',
                        color: '#334155',
                        backgroundColor: '#fff',
                        paddingTop: '0px !important',
                        paddingBottom: '0px !important',
                        '& .MuiOutlinedInput-input': {
                            paddingTop: '0px !important',
                            paddingBottom: '0px !important',
                            height: '35px',
                            display: 'flex',
                            alignItems: 'center'
                        },
                        '& fieldset': {
                            borderColor: '#e2e8f0',
                        },
                        '&:hover fieldset': {
                            borderColor: '#cbd5e1',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#2563eb',
                            borderWidth: '1px'
                        }
                    },
                    '& .MuiInputLabel-root': {
                        fontFamily: 'Segoe UI',
                        fontSize: '0.85rem',
                        color: '#64748b',
                        lineHeight: '1.43em',
                        transform: 'translate(14px, 8px) scale(1)', 
                        '&.MuiInputLabel-shrink': {
                            transform: 'translate(14px, -7px) scale(0.75)',
                            backgroundColor: '#fff',
                            padding: '0 4px'
                        }
                    }
                }}
            >
                <SearchableDropdown 
                    label="Search Context" 
                    data={contextData} 
                    onSelect={onSelectContext} 
                    allowCustomValue={false} 
                />
            </Box>

            {/* Column 2: Search Input Field */}
            <Box sx={{ width: '260px', flexShrink: 0 }}>
                <SearchBar 
                    placeholder="Search Test Actions..." 
                    value={searchValue}
                    onChange={handleInternalSearch}
                    onClear={handleClearSearch}
                    sx={{
                        '& .MuiInputBase-root': {
                            borderRadius: '6px !important',
                            height: '35px',
                            fontFamily: 'Segoe UI',
                            fontSize: '0.875rem'
                        }
                    }}
                />
            </Box>
            
            {/* Column 3: Add Action Button Anchor */}
            <Tooltip title="Click to Add Action" arrow>
                <IconButton 
                    aria-label="Add Action" 
                    sx={{ 
                        width: '35px',
                        height: '35px',
                        borderRadius: '6px',
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        flexShrink: 0,
                        transition: 'all 0.15s ease-in-out',
                        '&:hover': {
                            backgroundColor: '#1d4ed8',
                        }
                    }} 
                    onClick={showAddActionPopup}
                >
                    <AddIcon sx={{ fontSize: '1.2rem' }}/>
                </IconButton>
            </Tooltip>

            {/* Hidden Overlay Forms */}
            <CreateActionModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveAction}
                contextData={contextData}
                onAddNewContext={handleAddNewContext}
            />
        </Box>
    );
}