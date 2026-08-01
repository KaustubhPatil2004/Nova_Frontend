import { Box, IconButton, Tooltip } from "@mui/material";
import { useState } from "react";
import SearchBar from "../common/SearchBar";
import { Add as AddIcon } from '@mui/icons-material';
import { toast } from "react-toastify";
import CreateTestCaseModal, { TestCaseFormData } from "./CreateTestCaseModal";
import { createTestCase } from "@/api/testCase.api";
import { useNavigate } from "react-router-dom";

interface props {
    searchOnchange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function TestCaseHeader({ searchOnchange }: props) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const navigate = useNavigate();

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

    const handleSaveAction = async (actionData: TestCaseFormData) => {
        const response = await createTestCase({
            testName: actionData.actionName,
            workflowId: actionData.workflowId,
            description: actionData.description
        });
        if (response.status !== 201) {
            toast.error('Failed to create action: ' + response.data.message);
            return;
        }
        toast.success('Action created successfully!', { position: "top-right", autoClose: 3000 });
        setIsModalOpen(false);
        navigate(`/work-flows/${response.data.id}`);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 0.5,
                width: '100%'
            }}
        >
            {/* FIXED: Replaced manual field configuration with our modern premium shared search component */}
            {/* data-guide-id: target for the "Create a Workflow" guided tour (see modules/helpTour) */}
            <Box data-guide-id="workflow-search" sx={{ maxWidth: '280px', width: '100%' }}>
                <SearchBar
                    placeholder="Search Workflows..."
                    value={searchValue}
                    onChange={handleInternalSearch}
                    onClear={handleClearSearch}
                />
            </Box>

            <Tooltip title="Click to Add Workflow" arrow>
                <IconButton
                    data-guide-id="workflow-create-btn"
                    aria-label="Add Workflow"
                    sx={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '6px',
                        backgroundColor: '#2563eb',
                        color: '#fff',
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

            <CreateTestCaseModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveAction}
            />
        </Box>
    );
}