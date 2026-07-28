export const headers = [
    { headerName: 'Id', minWidth: 100 },
    { headerName: 'Workflow Name', minWidth: 250 },
    { headerName: 'Workflow ID', minWidth: 130 },
    { headerName: 'Status', minWidth: 100 },
    { headerName: 'Last Run At', minWidth: 150 },
    { headerName: 'Last Run Status', minWidth: 150 },
    { headerName: 'Created At', minWidth: 130 },
    { headerName: 'Modified At', minWidth: 130 },
    { headerName: 'Run Workflow', minWidth: 130 },
        { headerName: 'Edit', minWidth: 150 } ,
];
export const hyperLinkHeaders = [
    {
        headerName: 'Workflow Name',
        sxStyle: {
            color: '#3e3e3eff',
            textDecoration: 'underline',
            cursor: 'pointer'
        }
    },
    {
        headerName: 'Id',
        sxStyle: {
            color: '#1976d2',
            cursor: 'pointer'
        }
    }
];