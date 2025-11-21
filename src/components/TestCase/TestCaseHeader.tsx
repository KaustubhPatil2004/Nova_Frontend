import { Box, IconButton, Tooltip } from "@mui/material";
import { useState } from "react";
import SearchBar from "../common/SearchBar";
import { Add as AddIcon } from '@mui/icons-material';
import { toast } from "react-toastify";
import CreateTestCaseModal, { TestCaseFormData } from "./CreateTestCaseModal";
import { createTestCase } from "@/api/testCase.api";
import { useNavigate } from "react-router-dom";

interface props{
    searchOnchange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function TestCaseHeader({ searchOnchange }:props) {
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal state
    const navigate = useNavigate();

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

    const handleSaveAction = async (actionData: TestCaseFormData) => {
        console.log('Saving action:', actionData);
        const response = await createTestCase({
            testName: actionData.actionName,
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
        navigate(`/test-cases/${response.data.id}`);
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
            <SearchBar sx={searchFieldStyle} placeholder="Search Test Case" onChange={searchOnchange}/>
            <Tooltip title="Click to Add Test Case">
                <IconButton 
                    aria-label="Add Test Case" 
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
            <CreateTestCaseModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveAction}
            />
        </Box>
    )
}