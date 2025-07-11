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
  Tooltip,
  useMediaQuery,
  useTheme,
  Typography,
  Collapse,
  Card,
  CardContent,
  Divider,
  Stack
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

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
   
  }),
  columnHelper.accessor("fullName", {
    header: "Full Name",
   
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
        size="small"
      />
    ),
  }),
  columnHelper.accessor("dateTime", {
    header: "Date",
    cell: (info) => (
      <Typography variant="body2">
        {new Date(info.getValue()).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </Typography>
    ),
  }),
];

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontWeight: 'regualar',
  backgroundColor: theme.palette.grey[50],
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(1),
  },
}));

export default function CustomerSupport() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await customerSupportCollection();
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

  const handleRowClick = (userId: string) => {
    if (expandedRow === userId) {
      setExpandedRow(null);
    } else {
      setExpandedRow(userId);
    }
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
    <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2, boxShadow: 3, mt:"0" }}>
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
          <Box display="flex" justifyContent="flex-end" alignItems="center" p={2}>
           
            <Tooltip title="Refresh data">
              <IconButton
                onClick={handleRefresh}
                disabled={loading}
                sx={{
                  backgroundColor: COLORS.deepOrange,
                  color: "white",
                  "&:hover": {
                    backgroundColor: COLORS.deepOrange,
                  },
                  "&:disabled": {
                    backgroundColor: theme.palette.grey[300],
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <RefreshIcon sx={{ width: 24, height: 24 }} />
                  </Box>
                )}
              </IconButton>
            </Tooltip>
          </Box>

          {isMobile ? (
            <Box sx={{ p: 1 }}>
              {table.getRowModel().rows
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row) => {
                  const rowData = row.original;
                  return (
                    <Card 
                      key={row.id} 
                      sx={{ 
                        mb: 2, 
                        boxShadow: 2,
                        borderLeft: `4px solid ${
                          rowData.status === "Pending" ? theme.palette.warning.main :
                          rowData.status === "Resolved" ? theme.palette.success.main :
                          theme.palette.info.main
                        }`
                      }}
                    >
                      <CardContent>
                        <Stack spacing={1}>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="subtitle1" fontWeight="bold">
                              {rowData.fullName}
                            </Typography>
                            <IconButton 
                              size="small" 
                              onClick={() => handleRowClick(rowData.userId)}
                            >
                              {expandedRow === rowData.userId ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </IconButton>
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {rowData.subject}
                          </Typography>
                          <Box>
                            <Chip 
                              label={rowData.status} 
                              color={
                                rowData.status === "Pending" ? "warning" : 
                                rowData.status === "Resolved" ? "success" : "info"
                              } 
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                          
                          <Collapse in={expandedRow === rowData.userId} timeout="auto" unmountOnExit>
                            <Box sx={{ mt: 1 }}>
                              <Divider sx={{ my: 1 }} />
                              <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>User ID:</strong> {rowData.userId}
                              </Typography>
                              <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Issue:</strong> {rowData.issue}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Date:</strong> {new Date(rowData.dateTime).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </Typography>
                            </Box>
                          </Collapse>
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
            </Box>
          ) : (
            <>
              <TableContainer sx={{ maxHeight: 'calc(100vh - 200px)' }}>
                <MUITable stickyHeader>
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
                          sx={{ 
                            '&:last-child td, &:last-child th': { border: 0 },
                            '&:hover': { backgroundColor: theme.palette.action.hover }
                          }}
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
            </>
          )}

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={data.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              '& .MuiTablePagination-toolbar': {
                flexWrap: 'wrap',
                justifyContent: 'center',
                [theme.breakpoints.up('sm')]: {
                  justifyContent: 'flex-end',
                }
              }
            }}
          />
        </>
      )}
    </Paper>
  );
}