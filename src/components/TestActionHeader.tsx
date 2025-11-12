import { Box } from "@mui/material";
import SearchableDropdown from "./SearchableDropdown";
import { useState } from "react";

export default function TestActionHeader() {
    const [contextData, setContextData] = useState<{ label: string }[]>(
        [
            {label: 'No Context Available'}
        ]
    );
    const selectedContext:{label:string} = {label: 'No Context Available'};
    const onSelectContext = (option: { label: string } | null) => {
        if(option === null) return;
        selectedContext.label = option.label;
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
            }}
        >
            <SearchableDropdown label="Search Context" data={contextData} onSelect={onSelectContext}/>

        </Box>
    )
}
