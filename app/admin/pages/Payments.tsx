import React, { useState, useEffect, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/app/firebase/firebase";
import { getAllPayments } from "@/app/firebase/getAllPayments";
import { paymentUpdate } from "@/app/firebase/updatePaymentStatus";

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

type Document = {
    docId: string;
    uId: string;
    packageName: string;
    amount: string;
    paymentMethod: string;
    imageUrl: string;
    status: boolean;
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
    isActive: string;
    paymentMethod: string;
    points: string;
};

const columnHelper = createColumnHelper<Document>();

const Payments: React.FC = () => {
    const isSmallScreen = useMediaQuery('(max-width:600px)');
    const isMediumScreen = useMediaQuery('(max-width:900px)');

    const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
    const [data, setData] = useState<Document[]>([]);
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
    const [openDialog, setOpenDialog] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedPayment, setSelectedPayment] = useState<Document | null>(null);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);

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
    const handleApprove = async (status: boolean) => {
        if (!selectedPayment) return;

        console.log("Payment doc ID is"+selectedPayment.docId +"  "+status);

        try {
            const result = await paymentUpdate(selectedPayment.docId, "Payments", { status: status });
            if (result.success) {
                setAlert({ type: "success", message: `Payments successfully updated!` });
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

    const handleReject = async () => {
        if (!selectedPayment) return;
        // Add your reject logic here
        setAlert({ type: "success", message: "Payment rejected successfully!" });
        handleMenuClose();
        handleRefresh();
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
                    cell: (info) => {
                        const status = info.getValue();
                        return (
                            <Chip
                                label={status}
                                variant="outlined"
                                sx={{
                                    borderColor: COLORS.purple,
                                    color: "white",
                                    fontWeight: 600,
                                    bgcolor: COLORS.purple,
                                }}
                                size={isSmallScreen ? "small" : "medium"}
                            />
                        );
                    },
                    size: 100,
                }),
                columnHelper.accessor("status", {
                    header: "Status",
                    cell: (info) => {
                        const status = info.getValue();
                        console.log("Status is " + status)
                        const isApproved = status === true;
                        return (
                            <Chip
                                label={isApproved ? "Approved" : "Rejected"}
                                variant="outlined"
                                sx={{
                                    borderColor: isApproved ? "#4caf50" : "#e91e63",
                                    color: isApproved ? "#4caf50" : "#e91e63",
                                    fontWeight: 600,
                                }}
                                size={isSmallScreen ? "small" : "medium"}
                            />
                        );
                    },
                    size: 100,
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
            setData(result);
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

    // Rest of your existing handlers...

    const table = useReactTable({
        data,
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
                    {/* Action Buttons */}
                    <Box display="flex" justifyContent="flex-end" mb={2} gap={2} bgcolor={"white"}height={60}>
                        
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
                        <MenuItem onClick={() => handleApprove(true)}>Approve</MenuItem>
                        <MenuItem onClick={() => handleApprove(false)}>Reject</MenuItem>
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

                    {isSmallScreen ? (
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
                                {data.map((row) => (
                                    <Box key={row.docId}>
                                        <Card
                                            sx={{
                                                width: '100%',
                                                height: '100%',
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
                                                        label={row.status ? "Approved" : "Rejected"}
                                                        variant="outlined"
                                                        sx={{
                                                            borderColor: row.status ? "#4caf50" : "#e91e63",
                                                            color: row.status ? "#4caf50" : "#e91e63",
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
                                    </Box>
                                ))}
                            </Grid>
                        </Box>
                    ) : (
                        <TableContainer sx={{
                            maxHeight: 'calc(100vh - 200px)',
                            overflow: 'auto',
                            '&::-webkit-scrollbar': {
                                height: '8px',
                                width: '8px',
                            },
                        }}>
                            <MUITable>
                                <TableHead>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <TableRow key={headerGroup.id}>
                                            {headerGroup.headers.map((header) => (
                                                <TableCell
                                                    key={header.id}
                                                    sx={{
                                                        whiteSpace: 'nowrap'
                                                    }}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableHead>
                                <TableBody>
                                    {table.getRowModel().rows.map((row) => (
                                        <TableRow key={row.id}>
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
                                    ))}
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