import { Paper, Table, TableCell, TableContainer, TableHead, TableRow, TableBody, TablePagination } from "@mui/material";
import { useState } from "react";

interface header {
  headerName: string;
  minWidth: number;
}
interface row {
  [key: string]: any;
}
interface hyperLinkHeader{
  headerName: string;
  sxStyle: object;
}
interface props {
  headers: header[];
  rows: row[];
  rowsPerPageProp: number;
  hyperLinkHeaders?: hyperLinkHeader[];
  onRowClick?: (rowData: any) => void;
  onCellClick?: (rowData:any,cellName:string) => void;
}

export default function PaginationTable({ headers, rows, rowsPerPageProp, hyperLinkHeaders, onRowClick, onCellClick }: props) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageProp);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader aria-label="sticky table">
          <TableHead>
            <TableRow>
              {headers.map((header) => (
                <TableCell
                  key={header.headerName}
                  align="center"
                  style={{ 
                    padding: '14px 16px', 
                    minWidth: header.minWidth, 
                    fontWeight: 700,        // UPDATED: Stronger weight for distinct column authority
                    fontSize: '0.875rem',    // UPDATED: Crisper typography matching standard layouts
                    color: '#334155',        // UPDATED: Deep, distinct charcoal color instead of muted slate
                    backgroundColor: '#f8fafc',
                    borderBottom: '2px solid #cbd5e1'
                  }}
                >
                  {header.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, rowIndex) => {
                return (
                  <TableRow 
                    hover 
                    role="checkbox" 
                    tabIndex={-1} 
                    key={row.Id || rowIndex} 
                    onClick={() => onRowClick ? onRowClick(row) : {}}
                    sx={{
                      cursor: onRowClick ? 'pointer' : 'default',
                      transition: 'background-color 0.15s ease',
                      backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f8fafc', 
                      '&:hover': {
                        backgroundColor: '#f1f5f9 !important' 
                      }
                    }}
                  >
                    {headers.map((header, index) => {
                      const value = row[header.headerName];
                      const hasLinkConfig = hyperLinkHeaders?.some(h => h.headerName === header.headerName);
                      
                      const originalConfigStyle = hyperLinkHeaders?.find(h => h.headerName === header.headerName)?.sxStyle || {};
                      const sanitizedConfigStyle = { ...originalConfigStyle };
                      delete (sanitizedConfigStyle as any).color;
                      delete (sanitizedConfigStyle as any).textDecoration;

                      return (
                        <TableCell 
                          key={header.headerName} 
                          align={index === 0 ? "left" : "center"}
                          sx={{
                            paddingTop: '10px',
                            paddingBottom: '10px',
                            paddingRight: '16px',
                            paddingLeft: index === 0 ? '36px' : '16px', 
                            fontSize: '0.875rem',
                            color: '#475569',
                            borderBottom: '1px solid #f1f5f9',
                            
                            // Interactive Column Item Typography Sync
                            ...(hasLinkConfig ? {
                              color: '#1e293b', 
                              fontWeight: 500,  // UPDATED: Changed from chunky 600 to a clean medium-weight 500
                              textDecoration: 'none', 
                              cursor: 'pointer',
                              '&:hover': {
                                color: '#2563eb', 
                                textDecoration: 'underline', 
                              }
                            } : {}),
                            
                            ...sanitizedConfigStyle
                          }} 
                          onClick={(e) => {
                            if (onCellClick) {
                              e.stopPropagation();
                              onCellClick(row, header.headerName);
                            }
                          }}
                        >
                          {value}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 100]}
        component="div"
        count={rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          borderTop: '1px solid #e2e8f0',
          color: '#64748b',
          '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
            fontSize: '0.85rem'
          }
        }}
      />
    </Paper>
  );
}