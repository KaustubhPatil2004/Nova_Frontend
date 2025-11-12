import { Box, IconButton, Tooltip } from "@mui/material";
import SearchableDropdown from "../common/SearchableDropdown";
import { useEffect, useState } from "react";
import { getAllContexts } from "@/api/context.api";
import { contextOption } from "@/types/context.types";
import SearchBar from "../common/SearchBar";
import { Add as AddIcon } from '@mui/icons-material';
import AddActionPopup from "./AddActionPopup";


export default function TestActionHeader() {
    const [contextData, setContextData] = useState<contextOption[]>(
        [
            { label: 'No Context Available', id: '' }
        ]
    );
    const selectedContext: contextOption = { label: 'No Context Available', id: '' };
    const onSelectContext = (option: contextOption | null) => {
        if (option === null) return;
        selectedContext.label = option.label;
        selectedContext.id = option.id;
    }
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

    const showAddActionPopup = () => {
        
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
            <SearchableDropdown label="Search Context" data={contextData} onSelect={onSelectContext} />
            <SearchBar sx={searchFieldStyle} placeholder="Search Action" />
            <Tooltip title="Click to Add Action">
                <IconButton aria-label="Add Action" sx={{ mt: "-5px" }} onClick={() => { showAddActionPopup() }}>
                    <AddIcon fontSize="large" />
                </IconButton>
            </Tooltip>
        </ Box>
    )
}