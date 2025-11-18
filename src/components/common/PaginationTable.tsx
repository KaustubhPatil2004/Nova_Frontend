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
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 440 }}>
        <Table stickyHeader aria-label="sticky table">
          <TableHead>
            <TableRow>
              {headers.map((header) => (
                <TableCell
                  key={header.headerName}
                  align="center"
                  style={{ padding: '8px', minWidth: header.minWidth, fontWeight: 'bold' }}
                >
                  {header.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {
              rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row) => {
                  return (
                    <TableRow hover role="checkbox" tabIndex={-1} key={row.code} onClick={() => onRowClick ? onRowClick(row) : {}}>
                      {headers.map((header) => {
                        const value = row[header.headerName];
                        return (
                          <TableCell key={header.headerName} align="center" style={{...hyperLinkHeaders?.find(h => h.headerName === header.headerName)?.sxStyle}} onClick={()=>onCellClick?onCellClick(row,header.headerName):{}}>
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
      />
    </Paper>
  )
}
