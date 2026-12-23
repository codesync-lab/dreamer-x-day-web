import React, { useState, useEffect, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/app/firebase/firebase";
import { getAllPayments } from "@/app/firebase/getAllPayments";
import { documentStatusUpdate } from "@/app/firebase/updatePaymentStatus";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Fab,
    Paper,
    Stack,
    Table as MUITable,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Avatar,
    IconButton,
    Autocomplete,
    Tooltip,
    Chip,
    useMediaQuery,
    Typography,
    Card,
    CardContent,
    TableContainer,
    Menu,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    OutlinedInput,
} from "@mui/material";
import { Grid } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import { getAllUsers } from "@/app/firebase/getAllUsers";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import {
    ColumnDef,
    createColumnHelper,
    getCoreRowModel,
    useReactTable,
    flexRender,
} from "@tanstack/react-table";
import { uploadImage } from "@/app/firebase/uploadImageFireBase";
import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllEvents } from "@/app/firebase/getAllEvents";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";
import { getAllWinners } from "@/app/firebase/getAllWinners";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearIcon from "@mui/icons-material/Clear";

type Document = {
    docId: string;
    uId: string;
    packageName: string;
    amount: string;
    paymentMethod: string;
    imageUrl: string;
    status: string;
    startDate: string;
};

const initialState = {
    packageName: "",
    fullName: "",
    description: "",
    imageUrl: "",
    userId: "",
    points: "",
    date: null as Date | null,
};

type UserDocument = {
    docId: string;
    fullName: string;
    date: string;
    email: string;
    country: string;
    isActive: boolean;
    paymentMethod: string;
    points: string;
};

const columnHelper = createColumnHelper<Document>();

const Payments: React.FC = () => {
    const isSmallScreen = useMediaQuery('(max-width:600px)');
    const isMediumScreen = useMediaQuery('(max-width:900px)');

    const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
    const [data, setData] = useState<Document[]>([]);
    const [filteredData, setFilteredData] = useState<Document[]>([]);
    const [userData, setUserData] = useState<UserDocument[]>([]);
    const [form, setForm] = useState(initialState);
    const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [image, setImage] = useState<File | null>(null);
    const [errors, setErrors] = useState({
        packageName: "",
        fullName: "",
        date: "",
        description: "",
        userId: "",
        points: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [filtering, setFiltering] = useState(false); // New state for filter loading
    const [openDialog, setOpenDialog] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedPayment, setSelectedPayment] = useState<Document | null>(null);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);
    
    // Filter states
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>("all");
    const [selectedUser, setSelectedUser] = useState<string>("all");
    const [showFilters, setShowFilters] = useState(true);

    // Menu handlers
    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, payment: Document) => {
        setAnchorEl(event.currentTarget);
        setSelectedPayment(payment);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedPayment(null);
    };

    // Payment status handlers
    const handleApprove = async (status: string) => {
        if (!selectedPayment) return;

     

        try {
            const result = await documentStatusUpdate(selectedPayment.docId, "Payments", { status: status });
            if (result.success) {
                setAlert({ type: "success", message: `Payment successfully updated!` });
                handleRefresh();
            } else {
                setAlert({ type: "error", message: result.error || "Failed to update payment." });
            }
        } catch (error) {
            setAlert({ type: "error", message: "An error occurred while updating user role" });
        } finally {
            handleMenuClose();
        }
    };

    const handleDelete = async () => {
        if (!selectedPayment?.docId) return;
        const result = await deleteDocument(selectedPayment.docId, "Payments");
        if (result.success) {
            setAlert({ type: "success", message: "Deleted successfully!" });
            handleRefresh();
        } else {
            setAlert({ type: "error", message: result.error || "Failed to delete payment." });
        }
        handleMenuClose();
    };

    // Image dialog handlers
    const handleOpenImageDialog = (imageUrl: string) => {
        setAvatarPreview(imageUrl);
        setImageDialogOpen(true);
    };

    const handleCloseImageDialog = () => {
        setImageDialogOpen(false);
        setAvatarPreview(null);
    };

    const handleOpenDialog = () => setOpenDialog(true);
    const handleCloseDialog = () => {
        setForm(initialState);
        setErrors({
            packageName: "",
            fullName: "",
            date: "",
            description: "",
            userId: "",
            points: "",
        });
        setAvatarPreview(null);
        setOpenDialog(false);
        setIsSubmitting(false);
    };

    const handleRefresh = async () => {
        setLoading(true);
        try {
            await fetchSupportData();
            setAlert({ type: "success", message: "Data refreshed successfully!" });
        } catch (error) {
            setAlert({ type: "error", message: "Failed to refresh data" });
        } finally {
            setLoading(false);
        }
    };

    // Filter handlers
    const handleFilter = () => {
        setFiltering(true);
        setTimeout(() => {
            let filtered = [...data];
            
            // Filter by date if selected
            if (selectedDate) {
                filtered = filtered.filter(payment => {
                    const paymentDate = new Date(payment.startDate);
                    const selected = new Date(selectedDate);
                    return (
                        paymentDate.getDate() === selected.getDate() &&
                        paymentDate.getMonth() === selected.getMonth() &&
                        paymentDate.getFullYear() === selected.getFullYear()
                    );
                      
                });
            }
            
            // Filter by status if selected
            if (selectedStatus !== "all") {
                console.log("Filtering by status:", selectedStatus);
                
                filtered = filtered.filter(payment => {
                    if (selectedStatus === "true") return payment.status === "Approved";
                    if (selectedStatus === "false") return payment.status === "Rejected";
                    if (selectedStatus === "pending") return payment.status === "pending";
                    return true;
                });
            }
            
            // Filter by user if selected
            if (selectedUser !== "all") {
                filtered = filtered.filter(payment => payment.uId === selectedUser);
            }
            
            setFilteredData(filtered);
            setFiltering(false);
        }, 100); // Small delay to show filtering indicator for better UX
    };

    const handleClearFilters = () => {
        setSelectedDate(null);
        setSelectedStatus("all");
        setSelectedUser("all");
        setFilteredData(data);
    };

    useEffect(() => {
        const initializeColumns = () => {
            const baseColumns: ColumnDef<Document, any>[] = [
                columnHelper.accessor("docId", {
                    header: "Payment ID",
                    cell: (info) => {
                        const uid = info.getValue();
                        return typeof uid === 'string' || typeof uid === 'number'
                            ? String(uid).substring(0, 6)
                            : '';
                    },
                    size: isSmallScreen ? 80 : 100,
                }),
                columnHelper.accessor('uId', {
                    header: "User ID",
                    cell: (info) => {
                        const uid = info.getValue();
                        return typeof uid === 'string' || typeof uid === 'number'
                            ? String(uid).substring(0, 6)
                            : '';
                    },
                    size: isSmallScreen ? 80 : 100,
                }),
                columnHelper.accessor("imageUrl", {
                    header: "Receipt",
                    cell: (info) => (
                        <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            startIcon={<VisibilityIcon />}
                            onClick={() => handleOpenImageDialog(info.getValue())}
                            sx={{
                                textTransform: 'none',
                                fontSize: isSmallScreen ? '0.75rem' : '0.875rem'
                            }}
                        >
                            View
                        </Button>
                    ),
                    size: isSmallScreen ? 60 : 80,
                }),
                columnHelper.accessor("packageName", {
                    header: "Package Name",
                    cell: (info) => (
                        <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
                            {info.getValue()}
                        </Typography>
                    ),
                    size: isSmallScreen ? 120 : 150,
                }),
                columnHelper.accessor("amount", {
                    header: "Amount",
                    cell: (info) => (
                        <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
                            {info.getValue()}
                        </Typography>
                    ),
                    size: isSmallScreen ? 120 : 150,
                }),
                columnHelper.accessor("paymentMethod", {
                    header: "Payment Method",
                    size: 100,
                }),
                columnHelper.accessor("status", {
                    header: "Status",
                    size: 100,
                    cell: (info) => {
                        const status = info.getValue();
                     
                        let label = "";
                        let color = "";
                        let bgColor = "";

                        if (status === "Approved") {
                            label = "Approved";
                            color = "#2e7d32";
                            bgColor = "#e8f5e9";
                        } else if (status === "Rejected") {
                            label = "Rejected";
                            color = "#d32f2f";
                            bgColor = "#fdecea";
                        } else if (status === "pending") {
                            label = "Pending";
                            color = "#ed6c02";
                            bgColor = "#fff3e0";
                        }

                        return (
                            <Chip
                                label={label}
                                variant="outlined"
                                size={isSmallScreen ? "small" : "medium"}
                                sx={{
                                    borderColor: color,
                                    color: color,
                                    fontWeight: 600,
                                    bgcolor: bgColor,
                                }}
                            />
                        );
                    },
                }),
                columnHelper.accessor("startDate", {
                    header: "Date",
                    cell: (info) =>
                        new Date(info.getValue()).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                        }),
                    size: isSmallScreen ? 100 : 120,
                }),
                {
                    id: "actions",
                    header: "Actions",
                    cell: ({ row }) => (
                        <>
                            <IconButton
                                onClick={(e) => handleMenuOpen(e, row.original)}
                                size="small"
                            >
                                <MoreVertIcon fontSize={isSmallScreen ? "small" : "medium"} />
                            </IconButton>
                        </>
                    ),
                    size: 80,
                },
            ];

            if (isMediumScreen) {
                return baseColumns.filter(col =>
                    col.id !== "docId" &&
                    col.id !== "uid" &&
                    col.id !== "description"
                );
            }

            return baseColumns;
        };

        setColumns(initializeColumns());
    }, [isSmallScreen, isMediumScreen, refreshKey]);

    const fetchSupportData = async () => {
        try {
            const result = await getAllPayments();
            const resultUserData = await getAllUsers();
            setUserData(resultUserData);
            setData(result as any);
            setFilteredData(result as any);
        } catch (error) {
            console.error("Error fetching data:", error);
            setAlert({ type: "error", message: "Failed to fetch data" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSupportData();
    }, [refreshKey]);

    // Apply filters when filter criteria change
    useEffect(() => {
        handleFilter();
    }, [selectedDate, selectedStatus, selectedUser, data]);

    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Box component={isSmallScreen ? "div" : Paper} sx={{ height: isSmallScreen ? "auto" : "auto", width: "100%", overflow: "hidden", p: isSmallScreen ? 1 : 3 }}>
            {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                    <CircularProgress />
                </Box>
            ) : (
                <Box sx={{ height: "auto" }}>
                    {/* Filter Section */}
                    <Box 
                        sx={{ 
                            mb: 3, 
                            p: 2, 
                            backgroundColor: '#f5f5f5', 
                            borderRadius: 1,
                            border: '1px solid #e0e0e0',
                            position: 'relative' // For filter loading indicator
                        }}
                    >
                        {/* Filter Loading Overlay */}
                        {filtering && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    zIndex: 1,
                                    borderRadius: 1
                                }}
                            >
                                <CircularProgress size={24} />
                            </Box>
                        )}
                        
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <FilterListIcon /> Filters
                            </Typography>
                            
                        </Box>
                        
                        {showFilters && (
                            <Grid container spacing={2} alignItems="center">
                                {/* Date Filter */}
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            label="Filter by Date"
                                            value={selectedDate}
                                            onChange={(newValue) => setSelectedDate(newValue)}
                                            slotProps={{
                                                textField: {
                                                    size: "small",
                                                    fullWidth: true,
                                                    variant: "outlined"
                                                }
                                            }}
                                        />
                                    </LocalizationProvider>
                                </Grid>
                                
                                {/* Status Filter */}
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Status</InputLabel>
                                        <Select
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                            label="Status"
                                            input={<OutlinedInput label="Status" />}
                                        >
                                            <MenuItem value="all">All Status</MenuItem>
                                            <MenuItem value="true">Approved</MenuItem>
                                            <MenuItem value="false">Rejected</MenuItem>
                                            <MenuItem value="pending">Pending</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                
                                {/* User Filter */}
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>User</InputLabel>
                                        <Select
                                            value={selectedUser}
                                            onChange={(e) => setSelectedUser(e.target.value)}
                                            label="User"
                                            input={<OutlinedInput label="User" />}
                                        >
                                            <MenuItem value="all">All Users</MenuItem>
                                            {Array.from(new Set(data.map(payment => payment.uId))).map(userId => (
                                                <MenuItem key={userId} value={userId}>
                                                    User ID: {String(userId).substring(0, 6)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                
                                {/* Filter Actions */}
                               <Grid size={{ xs: 12 }}>
                                    <Box display="flex" gap={1} justifyContent="flex-end">
                                        <Button
                                            onClick={handleClearFilters}
                                            variant="outlined"
                                            size="small"
                                            startIcon={<ClearIcon />}
                                            sx={{ textTransform: 'none' }}
                                        >
                                            Clear Filters
                                        </Button>
                                        <Chip
                                            label={`${filteredData.length} payments found`}
                                            color="primary"
                                            variant="outlined"
                                            size="small"
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        )}
                    </Box>

                    {/* Action Buttons */}
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6" component="h1">
                            IAP Payments
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                ({filteredData.length} payments)
                            </Typography>
                        </Typography>
                        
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
                                        backgroundColor: "#cccccc",
                                    }
                                }}
                            >
                                {loading ? (
                                    <CircularProgress size={24} sx={{ color: "white" }} />
                                ) : (
                                    <RefreshIcon sx={{ width: 43 }} />
                                )}
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Alert Notification */}
                    {alert && (
                        <Alert severity={alert.type} sx={{ mb: 2 }} onClose={() => setAlert(null)}>
                            {alert.message}
                        </Alert>
                    )}

                    {/* Action Menu */}
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                    >
                        <MenuItem onClick={() => handleApprove("Approved")}>Approve</MenuItem>
                        <MenuItem onClick={() => handleApprove("Rejected")}>Reject</MenuItem>
                        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>Delete</MenuItem>
                    </Menu>

                    {/* Image Dialog */}
                    <Dialog open={imageDialogOpen} onClose={handleCloseImageDialog}>
                        <DialogTitle>Payment Receipt</DialogTitle>
                        <DialogContent>
                            {avatarPreview && (
                                <img
                                    src={avatarPreview}
                                    alt="Payment Receipt"
                                    style={{
                                        width: '100%',
                                        height: 'auto',
                                        maxHeight: '70vh',
                                        objectFit: 'contain'
                                    }}
                                />
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleCloseImageDialog}>Close</Button>
                        </DialogActions>
                    </Dialog>

                    {/* Main Content Loading Indicator */}
                    {filtering && !isSmallScreen ? (
                        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>Applying filters...</Typography>
                        </Box>
                    ) : isSmallScreen ? (
                        <Box
                            sx={{
                                overflowX: "auto",
                                height: "80vh",
                                width: "100%",
                                '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: 'transparent',
                                    borderRadius: '0px',
                                },
                            }}
                        >
                            <Grid container spacing={2}>
                                {filteredData.map((row) => (
                                    <Grid size={{ xs: 12 }} key={row.docId}>
                                        <Card
                                            sx={{
                                                width: '100%',
                                                borderRadius: 2,
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                            }}
                                        >
                                            <CardContent sx={{ p: 2 }}>
                                                {/* Top section: Package + Amount + Menu */}
                                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                                    <Box>
                                                        <Typography variant="subtitle1" fontWeight="bold">
                                                            {row.packageName}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {row.amount}
                                                        </Typography>
                                                    </Box>

                                                    <IconButton onClick={(e) => handleMenuOpen(e, row)} size="small">
                                                        <MoreVertIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>

                                                {/* Date & Status */}
                                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                    <Typography variant="body2">
                                                        {new Date(row.startDate).toLocaleDateString("en-US", {
                                                            year: "numeric",
                                                            month: "short",
                                                            day: "numeric",
                                                        })}
                                                    </Typography>
                                                    <Chip
                                                        label={row.status === "true" ? "Approved" : row.status === "false" ? "Rejected" : "Pending"}
                                                        variant="outlined"
                                                        sx={{
                                                            borderColor: row.status === "true" ? "#4caf50" : row.status === "false" ? "#e91e63" : "#ff9800",
                                                            color: row.status === "true" ? "#4caf50" : row.status === "false" ? "#e91e63" : "#ff9800",
                                                            fontWeight: 600,
                                                        }}
                                                        size={isSmallScreen ? "small" : "medium"}
                                                    />
                                                </Box>

                                                {/* IDs */}
                                                <Box mb={1}>
                                                    <Typography variant="body2" gutterBottom>
                                                        {"Payment ID: " + (row.docId ? String(row.docId).substring(0, 6) : "")}
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        {"User ID: " + (row.uId ? String(row.uId).substring(0, 6) : "")}
                                                    </Typography>
                                                </Box>

                                                {/* Payment Method */}
                                                <Box display="flex" alignItems="center" mb={1}>
                                                    <Typography variant="body2" fontWeight="medium">
                                                        Payment Method:
                                                    </Typography>
                                                    <Chip
                                                        label={row.paymentMethod}
                                                        variant="outlined"
                                                        sx={{
                                                            borderColor: COLORS.purple,
                                                            color: "white",
                                                            fontWeight: 600,
                                                            bgcolor: COLORS.purple,
                                                            ml: 1,
                                                        }}
                                                        size="small"
                                                    />
                                                </Box>

                                                {/* View Receipt Button */}
                                                <Box mt={2}>
                                                    <Button
                                                        fullWidth
                                                        variant="outlined"
                                                        color="primary"
                                                        size="small"
                                                        startIcon={<VisibilityIcon />}
                                                        onClick={() => handleOpenImageDialog(row.imageUrl)}
                                                    >
                                                        View Receipt
                                                    </Button>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    ) : (
                        <TableContainer sx={{
                            maxHeight: 'calc(100vh - 300px)',
                            overflow: 'auto',
                            '&::-webkit-scrollbar': {
                                height: '8px',
                                width: '8px',
                            },
                        }}>
                            <MUITable stickyHeader>
                                <TableHead>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <TableRow key={headerGroup.id}>
                                            {headerGroup.headers.map((header) => (
                                                <TableCell
                                                    key={header.id}
                                                    sx={{
                                                        whiteSpace: 'nowrap',
                                                        backgroundColor: '#f5f5f5',
                                                        fontWeight: 'bold'
                                                    }}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableHead>
                                <TableBody>
                                    {table.getRowModel().rows.length > 0 ? (
                                        table.getRowModel().rows.map((row) => (
                                            <TableRow key={row.id} hover>
                                                {row.getVisibleCells().map((cell) => (
                                                    <TableCell
                                                        key={cell.id}
                                                        sx={{
                                                            py: isMediumScreen ? 1 : 2,
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                                                <Typography color="text.secondary">
                                                    {filtering ? 'Applying filters...' : 'No payments found with the current filters'}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </MUITable>
                        </TableContainer>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default Payments;