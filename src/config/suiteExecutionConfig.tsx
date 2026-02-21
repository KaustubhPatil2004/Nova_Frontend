export const headers = [
    { headerName: 'Run Id', minWidth: 200 },
    { headerName: 'Date', minWidth: 130 },
    { headerName: 'Trigger', minWidth: 100 },
    { headerName: 'Status', minWidth: 100 },
    { headerName: 'Pass %', minWidth: 70 },
    { headerName: 'Failed', minWidth: 50 },
    { headerName: 'Duration', minWidth: 100 },
];

export const hyperLinkHeaders = [
    {
        headerName: 'Run Id',
        sxStyle: {
            color: '#1976d2',
            cursor: 'pointer',
            "&:hover": {
                textDecoration: 'underline',
            }
        }
    }
];

export const executionHeaders = [
    { headerName: 'Id', minWidth: 200 },
    { headerName: 'Suite Name', minWidth: 200 },
    { headerName: 'Execution Order', minWidth: 100 },
    { headerName: 'Status', minWidth: 100 },
    { headerName: 'Squad', minWidth: 100 },
]

export const executionHyperLinkHeaders = [
    {
        headerName: 'Id',
        sxStyle: {
            color: '#1976d2',
            cursor: 'pointer',
            "&:hover": {
                textDecoration: 'underline',
            }
        }
    }
]