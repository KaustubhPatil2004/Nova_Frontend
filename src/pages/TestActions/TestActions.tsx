import { Box, IconButton, Typography } from '@mui/material';
import { Assessment, CopyAllRounded, Delete } from '@mui/icons-material';
import TestActionHeader from '@/components/TestAction/TestActionHeader';
import PaginationTable from '@/components/common/PaginationTable';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAllActions } from '@/api/testAction.api';
import { contextOption } from '@/types/context.types';
import { headers, hyperLinkHeaders } from '@/config/actionConfig';
import { useNavigate } from 'react-router-dom';
import CloneActionModal from '@/components/TestAction/CloneActionModal';


export default function TestActions() {
    const [rows, setRows] = useState<any[]>([]);
    const [oldData, setOldData] = useState<any[]>([]);
    const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const searchTerm = event.target.value.toLowerCase();
        const filteredRows = oldData.filter(row =>
            row['Action Name'].toLowerCase().includes(searchTerm) ||
            row['Context'].toLowerCase().includes(searchTerm) ||
            row['Description'].toLowerCase().includes(searchTerm) ||
            row['Status'].toLowerCase().includes(searchTerm) ||
            row['Id'].toLowerCase().includes(searchTerm)
        );
        setRows(filteredRows);
    }
    const onSelectContext = (option: contextOption | null) => {
        if (option === null) return;
        const filteredRows = oldData.filter(row =>
            row['Context'].toLowerCase().includes(option.label.toLowerCase())
        );
        setRows(filteredRows);
    }
    const navigate = useNavigate();
    const onRowClick = (rowData: any) => {
        navigate(`/test-actions/${rowData.Id}`);
    }
    useEffect(() => {
        async function fetchActions() {
            // Fetch action data from API
            try {
                const response = await getAllActions();
                const actions = response.data.data;
                const formattedRows = actions.map((action) => ({
                    Id: action._id,
                    Context: action.context || 'No Context',
                    'Action Name': action.actionName,
                    Description: action.description || 'No Description',
                    Status: action.isActive ? 'Active' : 'Inactive',
                    'Created On': new Date(action.createdAt).toLocaleDateString(),
                    'Last Modified On': new Date(action.modifiedAt).toLocaleDateString(),
                    'Edit': (
                        <EditAction
                            actionData={{
                                id: action._id,
                                actionName: action.actionName,
                                description: action.description || '',
                                context: action.context || 'No Context'
                            }}
                        />
                    )
                }));
                setOldData(formattedRows);
                setRows(formattedRows);
            } catch (error) {
                console.error("Error fetching actions:", error);
                toast.error("Failed to fetch actions. Please try again later.");
            }
        }
        fetchActions();
    }, []);
    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assessment color="primary" />
                Test Actions
            </Typography>
            <TestActionHeader searchOnchange={handleSearchOnChange} onSelectContext={onSelectContext} />
            <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onRowClick={onRowClick} />
        </Box>
    );
}



interface EditActionProp {
    actionData: {
        id: string;
        actionName: string;
        description: string;
        context: string;
    };
}

function EditAction({ actionData }: EditActionProp) {
    const [openCloneModal, setOpenCloneModal] = useState(false);

    const handleCloneButton = (e: React.MouseEvent) => {
        e.stopPropagation();
        setOpenCloneModal(true);
    };

    const handleCloneSave = (data: {
        actionName: string;
        description: string;
    }) => {
        
        console.log('Cloned Action Payload:', data);
        // 🔜 Call clone API here
        // toast.success('Action cloned successfully');
    };

    return (
        <Box onClick={(e) => e.stopPropagation()}>
            <IconButton onClick={handleCloneButton}>
                <CopyAllRounded />
            </IconButton>

            <IconButton>
                <Delete />
            </IconButton>

            <CloneActionModal
                open={openCloneModal}
                onClose={() => setOpenCloneModal(false)}
                actionData={actionData}
                onSave={handleCloneSave}
            />
        </Box>
    );
}
