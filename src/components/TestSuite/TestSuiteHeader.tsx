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

    const searchFieldStyle = {
        minWidth: '150px',
        '& .MuiInputBase-root': {
            height: '35px',
            fontSize: '0.85rem',
        },
        '& .MuiInputLabel-root.Mui-focused': {
            color: 'blue',
        },
    };

    const showAddSuitePopup = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleSaveSuite = async (suiteData: TestSuiteFormData) => {
        console.log('Saving suite:', suiteData);
        const response = await createTestSuite({
            name: suiteData.name,
            description: suiteData.description,
            executionOrder: suiteData.executionOrder
        });
        console.log('API response:', response);
        if (response.status !== 201 && response.status !== 200) {
            console.error("Error creating suite:", response);
            toast.error('Failed to create suite: ' + (response.data as any).message);
            return;
        }
        toast.success('Suite created successfully!', { position: "top-right", autoClose: 3000 });
        setIsModalOpen(false);
        if (onSuiteCreated) {
            onSuiteCreated();
        }
    };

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
                    borderWidth: '1px',
                    borderColor: '#b1b1b1ff',
                },
                '& .MuiOutlinedInput-root': {
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderWidth: '1.5px',
                        borderColor: '#a7a2a2ff',
                    }
                }
            }}
        >
            <SearchBar 
                sx={searchFieldStyle} 
                onChange={searchOnchange} 
                placeholder="Search suites..."
            />
            
            <Tooltip title="Create New Suite" arrow placement="top">
                <IconButton
                    onClick={showAddSuitePopup}
                    sx={{
                        backgroundColor: '#f0f4ff',
                        '&:hover': {
                            backgroundColor: '#e0e8ff',
                            transform: 'scale(1.05)',
                        },
                        transition: 'all 0.2s ease-in-out',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                >
                    <AddIcon fontSize="medium" color="primary" />
                </IconButton>
            </Tooltip>

            <CreateTestSuiteModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveSuite}
            />
        </Box>
    );
}
