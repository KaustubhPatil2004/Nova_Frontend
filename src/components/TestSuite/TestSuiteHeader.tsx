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

    const showAddSuitePopup = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleSaveSuite = async (suiteData: TestSuiteFormData) => {
        const response = await createTestSuite({
            name: suiteData.name,
            description: suiteData.description,
            executionOrder: suiteData.executionOrder
        });
        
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
                alignItems: 'center',
                flexDirection: 'row',
                gap: 2,
                width: '100%',
                backgroundColor: 'transparent'
            }}
        >
            {/* Search Input Box */}
            <Box sx={{ width: '260px', flexShrink: 0 }}>
                <SearchBar 
                    placeholder="Search suites..."
                    onChange={searchOnchange}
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
            
            {/* UNIFIED ACTION BUTTON: Locked to 35px height & 6px matching border radius */}
            <Tooltip title="Create New Suite" arrow placement="top">
                <IconButton
                    onClick={showAddSuitePopup}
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
                >
                    <AddIcon sx={{ fontSize: '1.2rem' }} />
                </IconButton>
            </Tooltip>

            {/* Restored Production Creation Overlay */}
            <CreateTestSuiteModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveSuite}
            />
        </Box>
    );
}