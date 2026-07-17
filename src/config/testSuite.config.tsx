import { contextOption } from "@/types/context.types";

export const headers = [
    { headerName: 'Suite ID', minWidth: 200 },
    { headerName: 'Name', minWidth: 200 },
    { headerName: 'Description', minWidth: 250 },
    { headerName: 'Work Flows', minWidth: 100 },
    { headerName: 'Execution Order', minWidth: 130 },
    { headerName: 'Status', minWidth: 100 },
    { headerName: 'Created By', minWidth: 200 },
    { headerName: 'Created At', minWidth: 130 },
];

export const hyperLinkHeaders = [
    {
        headerName: 'Name',
        sxStyle: {
            color: '#3e3e3eff',
            textDecoration: 'underline',
            cursor: 'pointer'
        }
    },
    {
        headerName: 'Suite ID',
        sxStyle: {
            color: '#1976d2',
            cursor: 'pointer'
        }
    }
];

export const executionOrderData:contextOption[]=[
    { label: 'SEQUENTIAL', id: 'SEQUENTIAL' },
    { label: 'PARALLEL', id: 'PARALLEL' }
];
