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

interface props{
    searchOnchange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSelectContext: (option: contextOption | null) => void;
}

export default function TestActionHeader({ searchOnchange, onSelectContext }:props) {
    const [contextData, setContextData] = useState<contextOption[]>(
        [
            { label: 'No Context Available', id: '' }
        ]
    );
    const [actionContext, setActionContext] = useState<contextOption>(); // Raw context data for modal
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal state
    const navigate = useNavigate();
    useEffect(() => {
        // Fetch context data from API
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

    const searchFieldStyle = {
        minWidth: '150px',
        '& .MuiInputBase-root': {
            height: '35px', // Example height
            fontSize: '0.85rem',
        },
        '& .MuiInputLabel-root.Mui-focused': {
            color: 'blue',         // label color when focused
        },
    }

    // ✅ Optimized handlers with useCallback for better performance
    const showAddActionPopup = () => {
        setIsModalOpen(true);
    }

    const handleCloseModal = () => {
        setIsModalOpen(false);
    }

    const handleSaveAction = async (actionData: ActionFormData) => {
        console.log('Saving action:', actionData);
        if(actionData.context?.id)
            setActionContext(actionData.context);
        console.log('Updated action data:', actionData,'and context:', actionContext);
        if((!actionContext) && (!actionData.context?.id)){
            console.error("No context selected for the action.");
            return;
        }
        const response = await createAction({
            actionName: actionData.actionName,
            context: actionContext?.id ? actionContext?.label : actionData.context!.label,
            description: actionData.description
        });
        console.log('API response:', response);
        if(response.status !== 201){
            console.error("Error creating action:", response);
            toast.error('Failed to create action: '+response.data.message);
            return;
        }
        // Add your save logic here
        toast.success('Action created successfully!', { position: "top-right", autoClose: 3000 });
        setIsModalOpen(false);
        navigate(`/test-actions/${response.data.id}`);
    }

    const handleAddNewContext = async (contextName:string) => {
        if(!contextName) return;
        const newContextOption: contextOption | string = await saveContext(contextName);
        if(typeof newContextOption === 'string'){
            console.error("Error saving context:", newContextOption);
            return;
        }
        // Update local state with new context
        setActionContext(newContextOption);
    }

    return (
        <Box
            sx={{
                display: 'flex',
                overflowX: 'auto',
                gap: 2,
                p: 1,
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': {
                    height: 2,
                },
                '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#ccc',
                    borderRadius: 2,
                },
                '& .MuiOutlinedInput-notchedOutline': {
                    borderWidth: '1px', // Outline thickness
                    borderColor: '#b1b1b1ff', // Default border color
                },
                '& .MuiOutlinedInput-root': {
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderWidth: '1.5px', // Hover border thickness
                        borderColor: '#a7a2a2ff', // Hover border color
                    }
                }
            }
            }
        >
            <SearchableDropdown label="Search Context" data={contextData} onSelect={onSelectContext} allowCustomValue={false} />
            <SearchBar sx={searchFieldStyle} placeholder="Search Action" onChange={searchOnchange}/>
            <Tooltip title="Click to Add Action">
                <IconButton 
                    aria-label="Add Action" 
                    disableRipple
                    disableFocusRipple
                    sx={{ 
                        mt: "-5px",
                        border:'none',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                            backgroundColor: 'rgba(25, 118, 210, 0.1)',
                            transform: 'scale(1.05)',
                        },
                        '&:focus': {
                            outline: 'none',
                        }
                    }} 
                    onClick={showAddActionPopup} // ✅ Direct function reference for faster response
                >
                    <AddIcon fontSize="large"/>
                </IconButton>
            </Tooltip>

            {/* Modal Component */}
            <CreateActionModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveAction}
                contextData={contextData}
                onAddNewContext={handleAddNewContext}
            />
        </Box>
    )
}