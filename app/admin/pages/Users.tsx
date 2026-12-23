import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { storage } from "@/app/firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import RefreshIcon from "@mui/icons-material/Refresh";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import { getAllUsers } from "@/app/firebase/getAllUsers";
import { markAsAdmin } from "@/app/firebase/markAsAdmin";
import { getPaymentsById } from "@/app/firebase/getAllPaymentsById";
import {
  Alert,
  Box,
  Tooltip,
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
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Avatar,
  Typography,
  Card,
  CardContent,
  Chip,
  useMediaQuery,
  Grid,
  Divider,
  InputAdornment,
  LinearProgress
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Menu from "@mui/material/Menu";
import ClearIcon from "@mui/icons-material/Clear";

import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";

import { insertCollection } from "@/app/firebase/insertCollection";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import { updateDocument } from "@/app/firebase/updatedDocument";
import { adjustUserPoints } from "@/app/firebase/redeemRequests";
import {
  getPointsTransactionsByUid,
  type PointsTxn,
} from "@/app/firebase/pointsTransactions";

// Update COLORS constant
const COLORS = {
  deepOrange: '#f57c00',
  deepOrangeDark: '#e65100',
  // Add other colors as needed
};

// Update Document type to match the one from getAllUsers
type PaymentAccount = {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
};

interface AdProgress {
  adsWatched: number;
  isCompleted: boolean;
  lastUpdated: string | Date;
  packageName: string;
  totalAds: number;
}

type Document = {
  docId: string;
  fullName: string;
  date: string;
  email: string;
  country: string;
  isActive: boolean;
  isAdmin: boolean;
  paymentMethod: string;
  points: string;
  paymentAccount: PaymentAccount;
  adProgress: AdProgress | null;
  cnicFrontImageUrl?: string | null;
  cnicBackImageUrl?: string | null;
};

const POINTS_PER_PKR = 250;

function formatPtsPkr(pointsRaw: string | number) {
  const pts = Number(pointsRaw) || 0;
  const pkr = pts / POINTS_PER_PKR;
  return {
    pts,
    label: `${pts.toLocaleString()} pts`,
    pkr: `≈ Rs. ${pkr.toFixed(pkr % 1 === 0 ? 0 : 2)}`,
  };
}

const columnHelper = createColumnHelper<Document>();

const Users: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');

  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<any>([]);
  const [filteredData, setFilteredData] = useState<any>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<Document | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [openDialog, setOpenDialog] = React.useState(false);
  const [selectedRow, setSelectedRow] = React.useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [payments, setPayments] = React.useState<any[]>([]);
  const [loadingPayments, setLoadingPayments] = React.useState(false);

  // New state for Ads dialog
  const [openAdsDialog, setOpenAdsDialog] = React.useState(false);
  const [selectedUserForAds, setSelectedUserForAds] = React.useState<Document | null>(null);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustDelta, setAdjustDelta] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [adjustBusy, setAdjustBusy] = useState(false);
  const [dialogUser, setDialogUser] = useState<Document | null>(null);

  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [ledgerUser, setLedgerUser] = useState<Document | null>(null);
  const [ledgerRows, setLedgerRows] = useState<PointsTxn[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleOpenDialog = (rowData: any) => {
    setSelectedRow(rowData);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedRow(null);
  };

  // New handlers for Ads dialog
  const handleOpenAdsDialog = (user: Document) => {
    setSelectedUserForAds(user);
    console.log("ads detail", JSON.stringify(selectedUserForAds?.adProgress))
    setOpenAdsDialog(true);
  };

  const handleCloseAdsDialog = () => {
    setOpenAdsDialog(false);
    setSelectedUserForAds(null);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: Document) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleStatusChange = async (status: boolean) => {
    if (!selectedUser) return;

    try {
      const result = await updateDocument(selectedUser.docId, "users", { isActive: status });
      if (result.success) {
        setAlert({ type: "success", message: `User marked as ${status ? "Active" : "Inactive"} successfully!` });
        handleRefresh();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to update user status." });
      }
    } catch (error) {
      setAlert({ type: "error", message: "An error occurred while updating user status" });
    } finally {
      handleMenuClose();
    }
  };

  const _markAsAdmin = async (status: boolean) => {
    if (!selectedUser) return;

    try {
      const result = await markAsAdmin(selectedUser.docId, "users", { isAdmin: status });
      if (result.success) {
        setAlert({ type: "success", message: `User ${status ? "promoted to Admin" : "demoted to User"} successfully!` });
        handleRefresh();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to update user role." });
      }
    } catch (error) {
      setAlert({ type: "error", message: "An error occurred while updating user role" });
    } finally {
      handleMenuClose();
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await fetchSupportData();
      setSearchQuery(""); // Clear search on refresh
      setAlert({ type: "success", message: "Data refreshed successfully!" });
    } catch (error) {
      setAlert({ type: "error", message: "Failed to refresh data" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "users");
    if (result.success) {
      setAlert({ type: "success", message: "User deleted successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete user." });
    }
    handleMenuClose();
  };

  // Optimized search function
  const performSearch = (query: string, dataToSearch: any[]) => {
    if (!query.trim()) {
      return dataToSearch;
    }

    const lowercasedQuery = query.toLowerCase();

    return dataToSearch.filter((user: any) => {
      // Check multiple fields efficiently
      return (
        (user.fullName?.toLowerCase().includes(lowercasedQuery)) ||
        (user.email?.toLowerCase().includes(lowercasedQuery)) ||
        (user.username?.toLowerCase().includes(lowercasedQuery)) ||
        (user.docId?.toLowerCase().includes(lowercasedQuery)) ||
        (String(user.docId)?.toLowerCase().includes(lowercasedQuery))
      );
    });
  };

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Debounce search by 150ms
    searchTimeoutRef.current = setTimeout(() => {
      if (query.trim() === "") {
        setFilteredData(data);
      } else {
        const filtered = performSearch(query, data);
        setFilteredData(filtered);
      }
    }, 150);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setFilteredData(data);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    // Focus back on search input after clearing
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const fetchPayments = async () => {
      if (!selectedRow?.docId) return;

      setLoadingPayments(true);

      try {
        const result = await getPaymentsById(selectedRow.docId);
        setPayments(result);
      } catch (err) {
        console.error(err);
        setPayments([]);
      } finally {
        setLoadingPayments(false);
      }
    };

    fetchPayments();
  }, [selectedRow]);

  // Memoize columns to prevent unnecessary re-renders
  const memoizedColumns = useMemo(() => {
    const baseColumns: ColumnDef<Document, any>[] = [

      columnHelper.accessor("docId", {
        header: "User ID",
        cell: ({ row }) => {
          const uid = row.original.docId;

          return (
            <Typography
              sx={{
                color: "#1976d2",
                cursor: "pointer",
                fontWeight: 600,
                textDecoration: "underline",
              }}
              onClick={() => handleOpenDialog(row.original)}
            >
              {uid ? uid.toString().substring(0, 6) : ""}
            </Typography>
          );
        },
        size: isSmallScreen ? 80 : 100,
      }),

      columnHelper.accessor("fullName", {
        header: "Full Name",
        cell: (info) => (
          <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
            {info.getValue()}
          </Typography>
        ),
        size: isSmallScreen ? 120 : 150,
      }),
      columnHelper.accessor("email", {
        header: "Email",
        cell: (info) => {
          const email = info.getValue();
          return (
            <Tooltip title={email}>
              <Typography
                noWrap
                sx={{
                  maxWidth: isSmallScreen ? 100 : 150,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {email}
              </Typography>
            </Tooltip>
          );
        },
        size: isSmallScreen ? 120 : 200,
      }),
      columnHelper.accessor("country", {
        header: "Country",
        cell: (info) => (
          <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
            {info.getValue()}
          </Typography>
        ),
        size: isSmallScreen ? 120 : 150,
      }),
      columnHelper.accessor("isActive", {
        header: "Status",
        cell: (info) => {
          const isActive = info.getValue();
          return (
            <Chip
              label={isActive ? "Active" : "In-Active"}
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
        size: 100,
      }),
      columnHelper.accessor("isAdmin", {
        header: "Roles",
        cell: (info) => {
          const isAdmin = info.getValue();
          return (
            <Chip
              label={isAdmin ? "Admin" : "User"}
              variant="outlined"
              sx={{
                borderColor: isAdmin ? "green" : "blue",
                color: isAdmin ? "green" : "blue",
                fontWeight: 600,
                bgcolor: "transparent",
              }}
              size={isSmallScreen ? "small" : "medium"}
            />
          );
        },
        size: 100,
      }),
      columnHelper.accessor("points", {
        header: "Points / PKR",
        cell: (info) => {
          const { label, pkr } = formatPtsPkr(info.getValue());
          return (
            <Box>
              <Typography noWrap fontWeight={600} fontSize={13}>
                {label}
              </Typography>
              <Typography noWrap fontSize={12} color="text.secondary">
                {pkr}
              </Typography>
            </Box>
          );
        },
        size: isSmallScreen ? 120 : 150,
      }),

      columnHelper.display({
        id: "cnic",
        header: "CNIC",
        cell: ({ row }) => {
          const front = row.original.cnicFrontImageUrl;
          const back = row.original.cnicBackImageUrl;
          if (!front && !back) {
            return (
              <Typography variant="body2" color="text.secondary" fontStyle="italic">
                —
              </Typography>
            );
          }
          return (
            <Stack direction="row" spacing={0.5}>
              {front && (
                <Chip
                  label="Front"
                  size="small"
                  component="a"
                  href={front}
                  target="_blank"
                  clickable
                  sx={{ bgcolor: COLORS.deepOrange, color: "white" }}
                />
              )}
              {back && (
                <Chip
                  label="Back"
                  size="small"
                  component="a"
                  href={back}
                  target="_blank"
                  clickable
                  variant="outlined"
                  sx={{ borderColor: COLORS.deepOrange, color: COLORS.deepOrange }}
                />
              )}
            </Stack>
          );
        },
        size: 120,
      }),

      // Add the new Ads View column
      columnHelper.display({
        id: "ads",
        header: "Ads Progress",
        cell: ({ row }) => {
          const user = row.original;
          const hasAds = user.adProgress !== null;

          return (
            <Box>
              {hasAds ? (
                <Chip
                  label="View Ads Datail"
                  onClick={() => handleOpenAdsDialog(user)}
                  sx={{
                    backgroundColor: COLORS.deepOrange,
                    color: "white",
                    cursor: "pointer",
                    '&:hover': {
                      backgroundColor: COLORS.deepOrangeDark,
                    }
                  }}
                  size="small"
                />
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  No History
                </Typography>
              )}
            </Box>
          );
        },
        size: isSmallScreen ? 100 : 120,
      }),

      columnHelper.accessor("paymentAccount", {
        header: "Account Number",
        cell: (info) => {
          const account = info.getValue() as {
            bankName: string;
            accountNumber: string;
            accountHolderName: string;
          };

          return (
            <Box sx={{ maxWidth: isSmallScreen ? 120 : 200 }}>
              <Typography noWrap>
                <strong>Bank:</strong> {account.bankName || "-"}
              </Typography>
              <Typography noWrap>
                <strong>Account No:</strong> {account.accountNumber || "-"}
              </Typography>
              <Typography noWrap>
                <strong>Holder:</strong> {account.accountHolderName || "-"}
              </Typography>
            </Box>
          );
        },
        size: isSmallScreen ? 150 : 200,
      }),

      columnHelper.accessor("paymentMethod", {
        header: "Payment Method",
        cell: (info) => (
          <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
            {info.getValue()}
          </Typography>
        ),
        size: isSmallScreen ? 120 : 150,
      }),

      columnHelper.accessor("date", {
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
              color="inherit"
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
        col.id !== "description"
      );
    }

    return baseColumns;
  }, [isSmallScreen, isMediumScreen]);
  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllUsers();
      console.log("All Users", JSON.stringify(result, null, 2))
      const roleFilteredData = result.filter(user => {
        if (roleFilter === 'all') return true;
        if (roleFilter === 'admin') return user.isAdmin;
        if (roleFilter === 'user') return !user.isAdmin;
        return true;
      });
      setData(roleFilteredData);
      setFilteredData(roleFilteredData);
    } catch (error) {
      console.error("Error fetching data:", error);
      setAlert({ type: "error", message: "Failed to fetch users" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupportData();
  }, [refreshKey, roleFilter]);

  // Apply search filter whenever searchQuery or data changes
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredData(data);
    }
  }, [searchQuery, data]);

  // Memoize table data to prevent unnecessary re-renders
  const tableData = useMemo(() => filteredData, [filteredData]);

  const table = useReactTable({
    data: tableData,
    columns: memoizedColumns,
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
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <MenuItem
              onClick={() => handleStatusChange(true)}
              disabled={selectedUser?.isActive}
            >
              Mark as Active
            </MenuItem>
            <MenuItem
              onClick={() => handleStatusChange(false)}
              disabled={!selectedUser?.isActive}
            >
              Mark as Inactive
            </MenuItem>
            <MenuItem
              onClick={() => _markAsAdmin(true)}
              disabled={selectedUser?.isAdmin}
            >
              Promote to Admin
            </MenuItem>
            <MenuItem
              onClick={() => _markAsAdmin(false)}
              disabled={!selectedUser?.isAdmin}
            >
              Demote to User
            </MenuItem>
            <MenuItem
              onClick={() => {
                if (!selectedUser) return;
                setDialogUser(selectedUser);
                setAdjustDelta("");
                setAdjustReason("");
                setAdjustOpen(true);
                setAnchorEl(null);
              }}
              disabled={!selectedUser}
            >
              Adjust points…
            </MenuItem>
            <MenuItem
              onClick={async () => {
                if (!selectedUser) return;
                const user = selectedUser;
                setLedgerUser(user);
                setLedgerOpen(true);
                setAnchorEl(null);
                setLedgerLoading(true);
                try {
                  setLedgerRows(await getPointsTransactionsByUid(user.docId));
                } catch (error) {
                  console.error(error);
                  setLedgerRows([]);
                  setAlert({ type: "error", message: "Failed to load point history." });
                } finally {
                  setLedgerLoading(false);
                }
              }}
              disabled={!selectedUser}
            >
              Point history…
            </MenuItem>
            <MenuItem onClick={() => selectedUser && handleDelete(selectedUser)}>
              <Typography color="error">Delete User</Typography>
            </MenuItem>
          </Menu>

          <Dialog open={adjustOpen} onClose={() => setAdjustOpen(false)} fullWidth maxWidth="xs">
            <DialogTitle>Adjust points</DialogTitle>
            <DialogContent>
              <Typography variant="body2" mb={1}>
                {dialogUser?.fullName || dialogUser?.email} — current{" "}
                {formatPtsPkr(dialogUser?.points ?? 0).label} (
                {formatPtsPkr(dialogUser?.points ?? 0).pkr})
              </Typography>
              <TextField
                autoFocus
                margin="dense"
                label="Delta (e.g. 1000 or -500)"
                fullWidth
                type="number"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Reason (audit)"
                fullWidth
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAdjustOpen(false)}>Cancel</Button>
              <Button
                variant="contained"
                disabled={adjustBusy}
                onClick={async () => {
                  if (!dialogUser?.docId) return;
                  const delta = Number(adjustDelta);
                  if (!Number.isFinite(delta) || delta === 0) {
                    setAlert({ type: "error", message: "Enter a non-zero delta." });
                    return;
                  }
                  if (!adjustReason.trim()) {
                    setAlert({ type: "error", message: "Reason required." });
                    return;
                  }
                  setAdjustBusy(true);
                  const result = await adjustUserPoints(
                    dialogUser.docId,
                    delta,
                    adjustReason.trim()
                  );
                  setAdjustBusy(false);
                  if (result.success) {
                    setAlert({
                      type: "success",
                      message: `Points updated. New balance: ${result.balanceAfter}`,
                    });
                    setAdjustOpen(false);
                    setRefreshKey((k) => k + 1);
                  } else {
                    setAlert({ type: "error", message: result.error || "Adjust failed." });
                  }
                }}
              >
                Apply
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog open={ledgerOpen} onClose={() => setLedgerOpen(false)} fullWidth maxWidth="md">
            <DialogTitle>
              Point history — {ledgerUser?.fullName || ledgerUser?.email || ledgerUser?.docId}
            </DialogTitle>
            <DialogContent>
              {ledgerLoading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : ledgerRows.length === 0 ? (
                <Typography color="text.secondary">No pointsTransactions for this user.</Typography>
              ) : (
                <TableContainer sx={{ maxHeight: 420 }}>
                  <MUITable size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>When</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Title</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell align="right">Balance</TableCell>
                        <TableCell>Note</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {ledgerRows.map((txn) => (
                        <TableRow key={txn.docId}>
                          <TableCell>{txn.createdAt ? txn.createdAt.toLocaleString() : "—"}</TableCell>
                          <TableCell>{txn.type}</TableCell>
                          <TableCell>{txn.title}</TableCell>
                          <TableCell align="right">{txn.amount.toLocaleString()}</TableCell>
                          <TableCell align="right">{txn.balanceAfter.toLocaleString()}</TableCell>
                          <TableCell>{txn.note || "—"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </MUITable>
                </TableContainer>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setLedgerOpen(false)}>Close</Button>
            </DialogActions>
          </Dialog>

          {/* Action Buttons and Search */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
            {/* Search Field */}
            <Box sx={{ position: 'relative', flexGrow: 1, minWidth: isSmallScreen ? "100%" : 300 }}>
              <TextField
                inputRef={searchInputRef}
                placeholder="Search by name, email, username, or user ID..."
                value={searchQuery}
                onChange={handleSearchInput}
                size="small"
                sx={{
                  width: '100%',
                  maxWidth: isSmallScreen ? "100%" : 400,
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: COLORS.deepOrange,
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={clearSearch}
                        size="small"
                        edge="end"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap" justifyContent={isSmallScreen ? "center" : "flex-end"}>
              {/* Filter by Role */}
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel id="role-filter-label">Filter by Role</InputLabel>
                <Select
                  labelId="role-filter-label"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | 'admin' | 'user')}
                  label="Filter by Role"
                  startAdornment={<FilterListIcon color="action" sx={{ mr: 1 }} />}
                >
                  <MenuItem value="all">All Users</MenuItem>
                  <MenuItem value="admin">Admins Only</MenuItem>
                  <MenuItem value="user">Users Only</MenuItem>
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
                      backgroundColor: COLORS.deepOrangeDark,
                    },
                    "&:disabled": {
                      backgroundColor: "#cccccc",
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
          </Box>

          {/* Search Results Count */}
          {searchQuery && (
            <Typography variant="body2" color="text.secondary" mb={1}>
              Found {filteredData.length} user{filteredData.length !== 1 ? 's' : ''} matching "{searchQuery}"
            </Typography>
          )}
          <Typography variant="body2" fontWeight="bold" mb={1}>
            Total Users: {data.length}
          </Typography>
          {/* Alert Notification */}
          {alert && (
            <Alert severity={alert.type} sx={{ mb: 2 }} onClose={() => setAlert(null)}>
              {alert.message}
            </Alert>
          )}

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
                {filteredData.map((row: any) => (
                  <Box key={row.docId} sx={{ width: '100%' }}>
                    <Card
                      sx={{
                        width: '100%',
                        minHeight: 300,
                        borderRadius: 2,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <CardContent sx={{ p: 2, overflow: 'hidden' }}>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {row.fullName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {row.email}
                            </Typography>
                          </Box>

                          <Box display="flex" alignItems="center">
                            <Chip
                              label={row.isActive ? "Active" : "Inactive"}
                              variant="outlined"
                              size="small"
                              sx={{
                                borderColor: row.isActive ? "green" : "red",
                                color: row.isActive ? "green" : "red",
                                fontWeight: 600,
                                bgcolor: "transparent",
                                mr: 1
                              }}
                            />
                            <IconButton onClick={(e) => handleMenuOpen(e, row)} size="small">
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>

                        <Box mb={1}>
                          <Typography variant="body2" fontWeight="medium">
                            User ID:
                          </Typography>
                          <Typography variant="body2">
                            {row.docId ? String(row.docId).substring(0, 6) : ""}
                          </Typography>
                        </Box>

                        <Box mb={1}>
                          <Typography variant="body2" fontWeight="medium">
                            Country:
                          </Typography>
                          <Typography variant="body2">
                            {row.country}
                          </Typography>
                        </Box>

                        <Box mb={1}>
                          <Typography variant="body2" fontWeight="medium">
                            Payment Method:
                          </Typography>
                          <Typography variant="body2">
                            {row.paymentMethod}
                          </Typography>
                        </Box>

                        <Box mb={1}>
                          <Typography variant="body2" fontWeight="medium">
                            Ads Progress:
                          </Typography>
                          {row.adProgress ? (
                            <Chip
                              label="View Ads"
                              onClick={() => handleOpenAdsDialog(row)}
                              size="small"
                              sx={{
                                backgroundColor: COLORS.deepOrange,
                                color: "white",
                                cursor: "pointer",
                                mt: 0.5
                              }}
                            />
                          ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                              No History
                            </Typography>
                          )}
                        </Box>

                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            Joined Date:
                          </Typography>
                          <Typography variant="body2">
                            {new Date(row.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </Typography>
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
              "&::-webkit-scrollbar-track": {
                background: ""
              }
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
                            backgroundColor: 'background.paper',
                            position: 'sticky',
                            top: 0,
                            zIndex: 1,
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
                  ))}
                </TableBody>
              </MUITable>
            </TableContainer>
          )}
        </Box>
      )}

      {/* User History Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>User History</DialogTitle>

        <DialogContent>
          {selectedRow && (
            <>
              {/* ===== TOP : USER SUMMARY ===== */}
              <Box mb={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography>
                      <strong>User ID:</strong> {selectedRow.docId}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography>
                      <strong>Name:</strong> {selectedRow.fullName}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography>
                      <strong>Email:</strong> {selectedRow.email}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography>
                      <strong>Username:</strong> {selectedRow.username || "—"}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography>
                      <strong>Ads watched:</strong> {selectedRow.totalAdsWatched ?? 0}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <strong>Status:</strong> {selectedRow.isActive === true ? "Active" : "In-Active"}{"  "}
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              <Box mt={2}>
                <Typography variant="h6" gutterBottom>
                  Payment History
                </Typography>

                {loadingPayments && (
                  <Typography color="text.secondary">Loading payments...</Typography>
                )}

                {!loadingPayments && payments.length === 0 && (
                  <Typography color="text.secondary">No payment history found</Typography>
                )}

                {!loadingPayments &&
                  payments.map((payment) => (
                    <Box
                      key={payment.docId}
                      sx={{
                        border: "1px solid #e0e0e0",
                        borderRadius: 1,
                        p: 2,
                        mb: 2,
                      }}
                    >
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography>
                            <strong>Package:</strong> {payment.packageName}
                          </Typography>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography>
                            <strong>Amount:</strong> {payment.amount}
                          </Typography>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography>
                            <strong>Status:</strong> {payment.status}
                          </Typography>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography>
                            <strong>Payment Method:</strong>{" "}
                            {payment.paymentMethod || "N/A"}
                          </Typography>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                          <Typography>
                            <strong>Date:</strong>{" "}
                            {new Date(payment.startDate).toLocaleString()}
                          </Typography>
                        </Grid>

                        {payment.imageUrl && (
                          <Grid size={{ xs: 12 }}>
                            <Box
                              component="img"
                              src={payment.imageUrl}
                              alt="Receipt"
                              sx={{
                                width: "100%",
                                maxHeight: 200,
                                objectFit: "contain",
                                borderRadius: 1,
                                border: "1px solid #ddd",
                              }}
                            />
                          </Grid>
                        )}
                      </Grid>
                    </Box>
                  ))}
              </Box>
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseDialog} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Ads Progress Dialog */}
      <Dialog
        open={openAdsDialog}
        onClose={handleCloseAdsDialog}
        maxWidth="md" // Increased from "sm" to "md" to show multiple packages better
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Ad Progress History</Typography>
            <IconButton onClick={handleCloseAdsDialog} size="small">
              <ClearIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          {selectedUserForAds && (
            <>
              {/* User Summary */}
              <Box mb={3} p={2} bgcolor="#f5f5f5" borderRadius={1}>
                <Typography variant="subtitle2" gutterBottom>
                  <strong>User:</strong> {selectedUserForAds.fullName}
                </Typography>
                <Typography variant="subtitle2" gutterBottom>
                  <strong>Email:</strong> {selectedUserForAds.email}
                </Typography>
                <Typography variant="subtitle2">
                  <strong>User ID:</strong> {selectedUserForAds.docId}
                </Typography>
                <Typography variant="subtitle2" sx={{ mt: 1 }}>
                  <strong>Total Points:</strong> {selectedUserForAds.points}
                </Typography>
              </Box>

              {/* Ad Progress Details - Show ALL packages */}
              {selectedUserForAds.adProgress ? (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                    Active Packages ({Object.keys(selectedUserForAds.adProgress).length})
                  </Typography>

                  {/* Loop through each package in adProgress */}
                  {Object.entries(selectedUserForAds.adProgress).map(([packageId, progress]: [string, any]) => (
                    <Paper
                      key={packageId}
                      elevation={2}
                      sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 2,
                        border: '1px solid #e0e0e0',
                        '&:last-child': { mb: 0 }
                      }}
                    >
                      {/* Package Header with ID */}
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="subtitle1" fontWeight="bold" color="primary">
                          {progress.packageName} {packageId && `(Package #${packageId})`}
                        </Typography>
                        <Chip
                          label={progress.isCompleted ? "Completed" : "In Progress"}
                          color={progress.isCompleted ? "success" : "warning"}
                          size="small"
                        />
                      </Box>

                      <Grid container spacing={2}>
                        {/* Ads Watched */}
                        <Grid size={{ xs: 6 }}>
                          <Paper elevation={0} sx={{ p: 2, bgcolor: '#e3f2fd', textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">Ads Watched</Typography>
                            <Typography variant="h5" color="primary">
                              {progress.adsWatched || 0}
                            </Typography>
                          </Paper>
                        </Grid>

                        {/* Total Ads */}
                        <Grid size={{ xs: 6 }}>
                          <Paper elevation={0} sx={{ p: 2, bgcolor: '#e8f5e8', textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">Total Ads</Typography>
                            <Typography variant="h5" color="success.main">
                              {progress.totalAds || 0}
                            </Typography>
                          </Paper>
                        </Grid>

                        {/* Progress Bar */}
                        <Grid size={{ xs: 12 }}>
                          <Paper elevation={0} sx={{ p: 2, bgcolor: '#fff3e0' }}>
                            <Typography variant="body2" color="text.secondary">Progress</Typography>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box flex={1}>
                                <LinearProgress
                                  variant="determinate"
                                  value={((progress.adsWatched || 0) / (progress.totalAds || 1)) * 100}
                                  sx={{
                                    height: 10,
                                    borderRadius: 5,
                                    backgroundColor: '#ffe0b2',
                                    '& .MuiLinearProgress-bar': {
                                      backgroundColor: progress.isCompleted ? '#4caf50' : '#f57c00'
                                    }
                                  }}
                                />
                              </Box>
                              <Typography variant="body2" fontWeight="bold">
                                {Math.round(((progress.adsWatched || 0) / (progress.totalAds || 1)) * 100)}%
                              </Typography>
                            </Box>
                          </Paper>
                        </Grid>

                        {/* Last Updated */}
                        <Grid size={{ xs: 12 }}>
                          <Box display="flex" justifyContent="flex-end">
                            <Typography variant="caption" color="text.secondary">
                              Last Updated: {new Date(progress.lastUpdated).toLocaleString()}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}

                  {/* Summary Stats */}
                  <Box mt={3} p={2} bgcolor="#f5f5f5" borderRadius={1}>
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                      Summary
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="body2" color="text.secondary">Total Packages</Typography>
                        <Typography variant="h6">{Object.keys(selectedUserForAds.adProgress).length}</Typography>
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="body2" color="text.secondary">Completed</Typography>
                        <Typography variant="h6" color="success.main">
                          {Object.values(selectedUserForAds.adProgress).filter((p: any) => p.isCompleted).length}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Typography variant="body2" color="text.secondary">In Progress</Typography>
                        <Typography variant="h6" color="warning.main">
                          {Object.values(selectedUserForAds.adProgress).filter((p: any) => !p.isCompleted).length}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No ad progress history available for this user.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    The user hasn't started any ad campaigns yet.
                  </Typography>
                </Box>
              )}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseAdsDialog} variant="contained" color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;