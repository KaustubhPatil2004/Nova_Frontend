import { Box } from "@mui/material";
import SearchableDropdown from "../common/SearchableDropdown";
import { useEffect, useState } from "react";
import { getAllContexts } from "@/api/context.api";
import { contextOption } from "@/types/context.types";


export default function TestActionHeader() {
    const [contextData, setContextData] = useState<contextOption[]>(
        [
            {label: 'No Context Available', id: ''}
        ]
    );
    const selectedContext:contextOption = {label: 'No Context Available', id: ''};
    const onSelectContext = (option: contextOption | null) => {
        if(option === null) return;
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
    },[]);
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
            }}
        >
            <SearchableDropdown label="Search Context" data={contextData} onSelect={onSelectContext}/>

        </Box>
    )
}