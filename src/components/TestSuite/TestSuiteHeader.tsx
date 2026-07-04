import { Box, IconButton, Tooltip } from "@mui/material";
import { useState } from "react";
import SearchBar from "../common/SearchBar";
import { Add as AddIcon } from '@mui/icons-material';
import { toast } from "react-toastify";
import CreateTestSuiteModal, { TestSuiteFormData } from "./CreateTestSuiteModal";
import { createTestSuite } from "@/api/testSuite.api";

interface Props {
    searchOnchange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSuiteCreated?: () => void;
}

export default function TestSuiteHeader({ searchOnchange, onSuiteCreated }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const showAddSuitePopup = () => setIsModalOpen(true);
    const handleCloseModal = () => setIsModalOpen(false);

    const handleSaveSuite = async (suiteData: TestSuiteFormData) => {
        const response = await createTestSuite({
            name: suiteData.name,
            description: suiteData.description,
            executionOrder: suiteData.executionOrder
        });
        
        if (response.status !== 201 && response.status !== 200) {
            toast.error('Failed to create suite: ' + (response.data as any).message);
            return;
        }
        
        toast.success('Suite created successfully!', { position: "top-right", autoClose: 3000 });
        setIsModalOpen(false);
        if (onSuiteCreated) onSuiteCreated();
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, width: '100%' }}>
            <Box sx={{ width: '260px', flexShrink: 1 }}>
                <SearchBar 
                    placeholder="Search suites..."
                    onChange={searchOnchange}
                    sx={{
                        width: '100%',
                        // THE FIX: Target OutlinedInput directly to force the circular shape
                        '& .MuiOutlinedInput-root, & .MuiInputBase-root': {
                            height: '35px',
                            borderRadius: '50px', // Circular pill edges
                        },
                        // THE FIX: Force clear the hidden MUI padding that crushes the text
                        '& .MuiOutlinedInput-input, & .MuiInputBase-input': {
                            padding: '0 16px !important',
                            height: '35px !important',
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center'
                        }
                    }}
                />
            </Box>
            
            <Tooltip title="Create New Suite" arrow placement="top">
                <IconButton
                    onClick={showAddSuitePopup}
                    sx={{
                        width: '35px',
                        height: '35px',
                        borderRadius: '50%', // Restored to a perfect circle
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        flexShrink: 0,
                        '&:hover': { backgroundColor: '#1d4ed8' }
                    }}
                >
                    <AddIcon sx={{ fontSize: '1.2rem' }} />
                </IconButton>
            </Tooltip>

            <CreateTestSuiteModal open={isModalOpen} onClose={handleCloseModal} onSave={handleSaveSuite} />
        </Box>
    );
}