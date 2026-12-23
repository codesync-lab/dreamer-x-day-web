import React, { useState, useEffect, useMemo } from "react";
import { customerSupportCollection } from "@/app/firebase/collections";
import { documentStatusUpdate } from "@/app/firebase/updatePaymentStatus";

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
  Stack,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  ListItemIcon,
  ListItemText
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import UpdateIcon from "@mui/icons-material/Update";
import MoreVertIcon from "@mui/icons-material/MoreVert";

type Document = {
  docId: string;
  userId: string;
  fullName: string;
  email: string;
  status: string;
  subject: string;
  issue: string;
  dateTime: Date;
};

const columnHelper = createColumnHelper<Document>();

const statusOptions = ["Pending", "Reviewing", "Completed"];

const CustomerSupport = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [columns, setColumns] = useState<ColumnDef<Document,any>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [filteredData, setFilteredData] = useState<Document[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<{docId: string, currentStatus: string} | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedRowForAction, setSelectedRowForAction] = useState<Document | null>(null);

  // Filter data based on search term and status
  useEffect(() => {
    let filtered = data;

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.fullName?.toLowerCase().includes(searchLower) ||
        item.email?.toLowerCase().includes(searchLower) ||
        item.userId?.toLowerCase().includes(searchLower) ||
        item.subject?.toLowerCase().includes(searchLower)
      );
    }

    // Filter by status
    if (selectedStatus !== "All") {
      filtered = filtered.filter(item => item.status === selectedStatus);
    }

    setFilteredData(filtered);
    setPage(0); // Reset to first page when filters change
  }, [searchTerm, selectedStatus, data]);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await customerSupportCollection();
      setData(result);
      setFilteredData(result);
      setAlert({ type: "success", message: "Data refreshed successfully!" });
    } catch (error) {
      console.error("Error fetching customer support data:", error);
      setAlert({ type: "error", message: "Failed to fetch data" });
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

  // Handle status update
  const handleStatusUpdate = async (docId: string, status: string) => {
    try {
      const result = await documentStatusUpdate(docId, "CustomerSupport", { status });
      
      if (result.success) {
        setAlert({ type: "success", message: "Status updated successfully!" });
        fetchSupportData(); // Refresh data
      } else {
        setAlert({ type: "error", message: result.error || "Failed to update status" });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      setAlert({ type: "error", message: "An error occurred while updating status" });
    }
  };

  // Open status change dialog
  const openStatusDialog = (docId: string, currentStatus: string) => {
    setSelectedDoc({ docId, currentStatus });
    setNewStatus(currentStatus);
    setStatusDialogOpen(true);
  };
  
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');
  
  // Submit status change
  const submitStatusChange = async () => {
    if (!selectedDoc) return;
    
    await handleStatusUpdate(selectedDoc.docId, newStatus);
    setStatusDialogOpen(false);
    setSelectedDoc(null);
    setNewStatus("");
  };

  // Status badge component
  const StatusBadge = ({ status }: { status: string }) => {
    const getStatusColor = () => {
      switch (status) {
        case "Pending": return { bg: theme.palette.warning.light, color: theme.palette.warning.dark };
        case "Reviewing": return { bg: theme.palette.info.light, color: theme.palette.info.dark };
        case "Completed": return { bg: theme.palette.success.light, color: theme.palette.success.dark };
        default: return { bg: theme.palette.grey[300], color: theme.palette.grey[700] };
      }
    };

    const colors = getStatusColor();

    return (
      <Chip 
        label={status}
        size="small"
        sx={{
          backgroundColor: colors.bg,
          color: colors.color,
          fontWeight: 600,
          border: `1px solid ${colors.color}`,
          '& .MuiChip-label': {
            px: 1,
          }
        }}
      />
    );
  };

  // Handle action menu open
  const handleActionMenuOpen = (event: React.MouseEvent<HTMLElement>, row: Document) => {
    event.stopPropagation();
    setActionMenuAnchor(event.currentTarget);
    setSelectedRowForAction(row);
  };

  // Handle action menu close
  const handleActionMenuClose = () => {
    setActionMenuAnchor(null);
    setSelectedRowForAction(null);
  };

  // Handle status action from menu
  const handleStatusAction = (status: string) => {
    if (selectedRowForAction) {
      handleStatusUpdate(selectedRowForAction.docId, status);
    }
    handleActionMenuClose();
  };

  // Initialize columns
  useEffect(() => {
    const baseColumns: ColumnDef<Document, any>[] = [
      columnHelper.accessor("userId", {
        header: "User ID",
        cell: (info) => (
          <Typography variant="body2" noWrap sx={{ maxWidth: 120 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("fullName", {
        header: "Full Name",
        cell: (info) => (
          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("email", {
        header: "Email",
        cell: (info) => (
          <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("subject", {
        header: "Subject",
        cell: (info) => (
          <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("issue", {
        header: "Issue",
        cell: (info) => (
          <Tooltip title={info.getValue()}>
            <Typography variant="body2" noWrap sx={{ maxWidth: 250 }}>
              {info.getValue()}
            </Typography>
          </Tooltip>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Status",
         cell: (info) => {
                 const isActive = info.getValue();
                 return (
                   <Chip
                     label={isActive}
                     variant="outlined"
                     sx={{
                       borderColor: isActive ? "green" : "red",
                       color: isActive ? "green" : "red",
                       fontWeight: 600,
                       bgcolor: "transparent",
                     }}
                     size={isSmallScreen ? "small" : "medium"}
                   />
                 );
               },
      }),
      columnHelper.accessor("dateTime", {
        header: "Date",
        cell: (info) => (
          <Typography variant="body2">
            {new Date(info.getValue()).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            })}
          </Typography>
        ),
      }),
      {
        id: "quickActions",
        header: "Actions",
        cell: ({ row }) => (
          <Box display="flex" gap={0.5}>
            <Tooltip title="Actions">
              <IconButton
                size="small"
                onClick={(e) => handleActionMenuOpen(e, row.original)}
                sx={{
                  color: theme.palette.grey[600],
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  }
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ];

    // Adjust columns for mobile
    if (isMobile) {
      const mobileColumns = [
        columnHelper.accessor("fullName", {
          header: "Customer",
          cell: (info) => (
            <Typography variant="subtitle2" fontWeight="bold">
              {info.getValue()}
            </Typography>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Status",
          cell: (info) => (
            <Box display="flex" alignItems="center" gap={1}>
              <StatusBadge status={info.getValue()} />
            </Box>
          ),
        }),
      ];
      setColumns(mobileColumns);
    } else {
      setColumns(baseColumns);
    }
  }, [isMobile, theme, refreshKey]);

  useEffect(() => {
    fetchSupportData();
  }, [refreshKey]);

  const table = useReactTable({
    data: filteredData,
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

  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    fontWeight: 'regular',
    backgroundColor: theme.palette.grey[50],
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(1),
    },
  }));

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2, boxShadow: 3, mt: "0", p: isMobile ? 1 : 2 }}>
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
          {/* Header with Search and Filters */}
          <Box display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="space-between" alignItems={isMobile ? "stretch" : "center"} gap={2} mb={2}>
            {/* Search Field */}
            <TextField
              placeholder="Search by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                minWidth: isSmallScreen ? "100%" : 300,
                flexGrow: 1,
                maxWidth: isSmallScreen ? "100%" : 400,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'gray',
                    borderWidth: 1,
                  },
                  '&:hover fieldset': {
                    borderColor: 'blue',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'blue',
                    borderWidth: 2,
                    boxShadow: 'none',
                  },
                  '& input': {
                    boxShadow: 'none !important',
                    border: 'none !important',
                  },
                },
              }}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />

            {/* Status Filter */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                displayEmpty
              >
                <MenuItem value="All">All Status</MenuItem>
                {statusOptions.map((status) => (
                  <MenuItem key={status} value={status}>
                    <StatusBadge status={status} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Refresh Button */}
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

          {/* Alert Notification */}
          {alert && (
            <Alert 
              severity={alert.type} 
              sx={{ mb: 2 }} 
              onClose={() => setAlert(null)}
            >
              {alert.message}
            </Alert>
          )}

          {/* Results Count */}
          <Typography variant="body2" color="text.secondary" mb={2}>
            Showing {filteredData.length} of {data.length} tickets
            {searchTerm && ` for "${searchTerm}"`}
            {selectedStatus !== "All" && ` with status "${selectedStatus}"`}
          </Typography>

          {/* Mobile View */}
          {isMobile ? (
            <Box>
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
                          rowData.status === "Reviewing" ? theme.palette.info.main :
                          theme.palette.success.main
                        }`
                      }}
                    >
                      <CardContent>
                        <Stack spacing={1}>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Box>
                              <Typography variant="subtitle1" fontWeight="bold">
                                {rowData.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {rowData.email}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                              <StatusBadge status={rowData.status} />
                              <IconButton 
                                size="small" 
                                onClick={() => handleRowClick(rowData.userId)}
                              >
                                {expandedRow === rowData.userId ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                              </IconButton>
                            </Box>
                          </Box>
                          <Typography variant="body2" fontWeight="medium">
                            {rowData.subject}
                          </Typography>
                          
                          <Collapse in={expandedRow === rowData.userId} timeout="auto" unmountOnExit>
                            <Box sx={{ mt: 1 }}>
                              <Divider sx={{ my: 1 }} />
                              <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>User ID:</strong> {rowData.userId}
                              </Typography>
                              <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Issue:</strong> {rowData.issue}
                              </Typography>
                              <Typography variant="body2" sx={{ mb: 2 }}>
                                <strong>Date:</strong> {new Date(rowData.dateTime).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </Typography>
                              
                              {/* Action Menu for Mobile */}
                              <Box display="flex" gap={1} flexWrap="wrap">
                                <IconButton
                                  size="small"
                                  onClick={(e) => handleActionMenuOpen(e, rowData)}
                                  sx={{
                                    color: theme.palette.grey[600],
                                    '&:hover': {
                                      backgroundColor: theme.palette.action.hover,
                                    }
                                  }}
                                >
                                  <MoreVertIcon />
                                </IconButton>
                              </Box>
                            </Box>
                          </Collapse>
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
            </Box>
          ) : (
            /* Desktop View */
            <>
              <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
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
                            '&:hover': { backgroundColor: theme.palette.action.hover },
                            cursor: 'pointer'
                          }}
                          onClick={() => handleRowClick(row.original.userId)}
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

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredData.length}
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

          {/* Status Update Dialog */}
          <Dialog
            open={statusDialogOpen}
            onClose={() => setStatusDialogOpen(false)}
            maxWidth="xs"
            fullWidth
          >
            <DialogTitle>Update Ticket Status</DialogTitle>
            <DialogContent>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  size="medium"
                >
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <StatusBadge status={status} />
                        <Typography>{status}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setStatusDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={submitStatusChange} 
                variant="contained"
                disabled={!newStatus || newStatus === selectedDoc?.currentStatus}
              >
                Update Status
              </Button>
            </DialogActions>
          </Dialog>

          {/* Action Menu */}
          <Menu
            anchorEl={actionMenuAnchor}
            open={Boolean(actionMenuAnchor)}
            onClose={handleActionMenuClose}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Status options */}
            <MenuItem onClick={() => handleStatusAction("Completed")} disabled={selectedRowForAction?.status === "Completed"}>
              <ListItemIcon>
                <CheckCircleIcon fontSize="small" color="success" />
              </ListItemIcon>
              <ListItemText>Mark as Completed</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => handleStatusAction("Reviewing")} disabled={selectedRowForAction?.status === "Reviewing"}>
              <ListItemIcon>
                <UpdateIcon fontSize="small" color="info" />
              </ListItemIcon>
              <ListItemText>Mark as Reviewing</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => handleStatusAction("Pending")} disabled={selectedRowForAction?.status === "Pending"}>
              <ListItemIcon>
                <PendingIcon fontSize="small" color="warning" />
              </ListItemIcon>
              <ListItemText>Mark as Pending</ListItemText>
            </MenuItem>
            <Divider />
            {/* Edit status option */}
        
          </Menu>
        </>
      )}
    </Paper>
  );
};

export default CustomerSupport;