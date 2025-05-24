import React, { useState, useEffect } from "react";
import { customerSupportCollection } from "@/app/firebase/collections";
import COLORS from "@/app/helpers/constants";
import {
  ColumnDef,
  createColumnHelper,
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Chip,
  TableContainer,
  Table as MUITable,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  TablePagination,
  styled,
  CircularProgress,
  Box,
  IconButton,
  Tooltip
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

type Document = {
  userId: string;
  fullName: string;
  status: string;
  subject: string;
  issue: string;
  dateTime: Date;
};

const columnHelper = createColumnHelper<Document>();

const initializedColumns: ColumnDef<Document, any>[] = [
  columnHelper.accessor("userId", {
    header: "User ID",
    cell: (info) => <strong>{info.getValue()}</strong>,
  }),
  columnHelper.accessor("fullName", {
    header: "Full Name",
    cell: (info) => <strong>{info.getValue()}</strong>,
  }),
  columnHelper.accessor("subject", {
    header: "Subject",
  }),
  columnHelper.accessor("issue", {
    header: "Issue",
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => (
      <Chip 
        label={info.getValue()} 
        color={
          info.getValue() === "Pending" ? "warning" : 
          info.getValue() === "Resolved" ? "success" : "info"
        } 
        variant="outlined" 
      />
    ),
  }),
  columnHelper.accessor("dateTime", {
    header: "Date",
    cell: (info) =>
      new Date(info.getValue()).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
  }),
];

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontWeight: 'bold',
  backgroundColor: theme.palette.grey[50],
}));

export default function CustomerSupport() {
  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await customerSupportCollection();
      console.log("Snap Shots Data is :"+JSON.stringify(result))
      setData(result);
    } catch (error) {
      console.error("Error fetching customer support data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    setColumns(initializedColumns);
    fetchSupportData();
  }, [refreshKey]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="300px"
        >
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box display="flex" justifyContent="flex-end" p={2}>
              <Box display="flex" justifyContent="flex-end" mb={2} gap={2}>
                       
                        <Tooltip title="Refresh data">
                          <IconButton
                            onClick={handleRefresh}
                            disabled={loading}
                            
                            sx={{
                              height: 56,
                              width: 56,
                              mt:1,
                              backgroundColor: COLORS.deepOrange,
                              color: "white",
                              "&:hover": {
                                backgroundColor: COLORS.deepOrange,
                              },
                              "&:disabled": {
                                backgroundColor: "#cccccc",
                              }
                            }}
                          >
                            {loading ? (
                              <CircularProgress size={24} sx={{ color: "white" }} />
                            ) : (
                              <RefreshIcon sx={{width:40}} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Box>
          </Box>

          <TableContainer>
            <MUITable>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <StyledTableCell key={header.id}>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </StyledTableCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {table.getRowModel().rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow
                      key={row.id}
                      hover
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
              </TableBody>
            </MUITable>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={data.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}
    </Paper>
  );
}