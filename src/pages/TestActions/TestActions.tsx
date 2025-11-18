import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import TestActionHeader from '@/components/TestAction/TestActionHeader';
import PaginationTable from '@/components/common/PaginationTable';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAllActions } from '@/api/testAction.api';
import { contextOption } from '@/types/context.types';
import { headers, hyperLinkHeaders } from '@/config/actionConfig';
import { useNavigate } from 'react-router-dom';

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
            <TestActionHeader searchOnchange={handleSearchOnChange} onSelectContext={onSelectContext}/>
            <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onRowClick={onRowClick}/>
        </Box>
    );
}