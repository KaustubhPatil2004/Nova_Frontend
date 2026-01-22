export const headers = [
    { headerName: 'Id', minWidth: 100 },
    { headerName: 'Context', minWidth: 130 },
    { headerName: 'Action Name', minWidth: 250 },
    { headerName: 'Description', minWidth: 250 },
    { headerName: 'Status', minWidth: 100 },
    { headerName: 'Created On', minWidth: 150 },
    { headerName: 'Last Modified On', minWidth: 150 },
    { headerName: 'Edit', minWidth: 100}
];

export const hyperLinkHeaders = [
    {
        headerName: 'Action Name',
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