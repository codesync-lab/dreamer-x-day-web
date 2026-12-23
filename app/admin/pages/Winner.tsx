import React, { useState, useEffect, useRef, useMemo } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/app/firebase/firebase";
import { updateDocument } from "@/app/firebase/updateDocutments";
 // Import the update function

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
  Checkbox,
  FormControlLabel,
  Switch,
  InputAdornment,
  Zoom,
} from "@mui/material";
import { Grid } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import { getAllUsers } from "@/app/firebase/getAllUsers";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import SearchIcon from "@mui/icons-material/Search";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CloseIcon from "@mui/icons-material/Close";
import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import { insertCollection } from "@/app/firebase/insertCollection";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";
import { getAllWinners } from "@/app/firebase/getAllWinners";
import DeleteIcon from "@mui/icons-material/Delete";

type Document = {
  docId: string;
  packageName: string;
  fullName: string;
  description: string;
  imageUrl: string;
  date: Date;
  uid: string;
  points: string;
  rewardStatus?: string;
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

const Winner: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');

  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [filteredData, setFilteredData] = useState<Document[]>([]);
  const [userData, setUserData] = useState<UserDocument[]>([]);
  const [form, setForm] = useState({
    docId: "",
    packageName: "",
    fullName: "",
    description: "",
    imageUrl: "",
    userId: "",
    points: "",
    date: null as Date | null,
  });
  const [editForm, setEditForm] = useState<Partial<Document> | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [editImage, setEditImage] = useState<File | null>(null);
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
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Filter data based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredData(data);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = data.filter(item =>
      item.fullName?.toLowerCase().includes(searchLower) ||
      item.docId?.toLowerCase().includes(searchLower) ||
      item.packageName?.toLowerCase().includes(searchLower) ||
      item.uid?.toLowerCase().includes(searchLower) 
   
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => {
    setForm({
      docId: "",
      packageName: "",
      fullName: "",
      description: "",
      imageUrl: "",
      userId: "",
      points: "",
      date: null,
    });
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

  const handleOpenEditDialog = (document: Document) => {
    setEditForm({
      ...document,
      date: new Date(document.date),
    });
    setEditAvatarPreview(document.imageUrl);
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setEditForm(null);
    setEditAvatarPreview(null);
    setEditImage(null);
    setOpenEditDialog(false);
  };

  const handleOpenImageDialog = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setOpenImageDialog(true);
  };

  const handleCloseImageDialog = () => {
    setOpenImageDialog(false);
    setSelectedImage("");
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

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "Winners");
    if (result.success) {
      setAlert({ type: "success", message: "Deleted successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete event." });
    }
  };

  // Handle status toggle
  const handleStatusToggle = async (doc: Document) => {
    const newStatus = doc.rewardStatus === "Paid" ? "Un-Paid" : "Paid";
    
    const result = await updateDocument("Winners", doc.docId, {
      rewardStatus: newStatus
    });

    if (result.success) {
      setAlert({ type: "success", message: "Status updated successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to update status" });
    }
  };

  useEffect(() => {
    const initializeColumns = () => {
      const baseColumns: ColumnDef<Document, any>[] = [
        columnHelper.accessor("docId", {
          header: "Event ID",
          cell: (info) => {
            const uid = info.getValue();
            return typeof uid === 'string' || typeof uid === 'number'
              ? String(uid).substring(0, 6)
              : '';
          },
          size: isSmallScreen ? 80 : 100,
        }),
        columnHelper.accessor('uid', {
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
          header: "Image",
          cell: (info) => {
            const imageUrl = info.getValue();
            return (
              <Box
                sx={{
                  width: isSmallScreen ? 40 : 50,
                  height: isSmallScreen ? 40 : 50,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  cursor: 'pointer',
                  '&:hover .image-overlay': {
                    opacity: 1,
                  }
                }}
                onClick={() => handleOpenImageDialog(imageUrl)}
              >
                <Avatar
                  src={imageUrl}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    }
                  }}
                />
                <Box
                  className="image-overlay"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                    borderRadius: '50%',
                  }}
                >
                  <ZoomInIcon sx={{ color: 'white', fontSize: 20 }} />
                </Box>
              </Box>
            );
          },
          size: isSmallScreen ? 60 : 80,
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
        columnHelper.accessor("packageName", {
          header: "Package",
          cell: (info) => (
            <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
              {info.getValue()}
            </Typography>
          ),
          size: isSmallScreen ? 120 : 150,
        }),
        columnHelper.accessor("points", {
          header: "Points",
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
        columnHelper.accessor("rewardStatus", {
          header: "Status",
          cell: (info) => {
            const status = info.getValue();
            const isPaid = status?.toLowerCase() === "paid";
            return (
              <Box display="flex" alignItems="center">
                <Chip
                  label={status}
                  variant="outlined"
                  sx={{
                    borderColor: isPaid ? "#4caf50" : "#e91e63",
                    color: isPaid ? "#4caf50" : "#e91e63",
                    fontWeight: 600,
                    mr: 1,
                  }}
                  size={isSmallScreen ? "small" : "medium"}
                />
                <Switch
                  size="small"
                  checked={isPaid}
                  onChange={() => handleStatusToggle(info.row.original)}
                  color="success"
                />
              </Box>
            );
          },
          size: 150,
        }),
        columnHelper.accessor("description", {
          header: "Description",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 200 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
          size: isSmallScreen ? 150 : 200,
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
            <Box display="flex" gap={1}>
              <IconButton
                onClick={() => handleOpenEditDialog(row.original)}
                color="primary"
                size="small"
              >
                <EditIcon fontSize={isSmallScreen ? "small" : "medium"} />
              </IconButton>
              <IconButton
                onClick={() => handleDelete(row.original)}
                color="error"
                size="small"
              >
                <DeleteIcon fontSize={isSmallScreen ? "small" : "medium"} />
              </IconButton>
            </Box>
          ),
          size: 120,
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
  }, [isSmallScreen, isMediumScreen, refreshKey, data]);

  const fetchSupportData = async () => {
    try {
      const result = await getAllWinners();
      const resultUserData = await getAllUsers();
      setUserData(resultUserData);
      setData(result);
      setFilteredData(result);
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date: Date | null) => {
    setForm({ ...form, date });
    setErrors({ ...errors, date: "" });
  };



  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    let valid = true;
    let newErrors = {
      packageName: "",
      fullName: "",
      date: "",
      description: "",
      userId: "",
      points: "",
    };

    if (!form.packageName.trim()) {
      newErrors.packageName = "Package Name is required";
      valid = false;
    }
    if (!form.fullName.trim()) {
      newErrors.fullName = "Full Name is required";
      valid = false;
    }
    if (!form.description.trim()) {
      newErrors.description = "Description is required";
      valid = false;
    }
    if (!form.date) {
      newErrors.date = "Date is required";
      valid = false;
    }
    if (!form.userId.trim()) {
      newErrors.userId = "User ID is required";
      valid = false;
    }
    if (!form.points) {
      newErrors.points = "Points are required";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setAlert(null);

    let imageUrl = "";

    try {
      if (image) {
        const path = `event-images/${Date.now()}-${image.name}`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, image);

        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            null,
            (error) => {
              console.error("Upload error:", error);
              setAlert({ type: "error", message: "Image upload failed" });
              reject(error);
            },
            async () => {
              imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve();
            }
          );
        });
      }

      const result = await insertCollection("Winners", {
        packageName: form.packageName,
        fullName: form.fullName,
        description: form.description,
        imageUrl: imageUrl,
        date: form.date?.toISOString(),
        points: form.points,
        uid: form.userId,
        rewardStatus: "Un-Paid",
      });

      if (result.success) {
        setAlert({ type: "success", message: "Winner added successfully!" });
        handleRefresh();
        handleCloseDialog();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to add winner." });
      }
    } catch (error) {
      console.error("Error:", error);
      setAlert({ type: "error", message: "An error occurred while saving the winner." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!editForm || !editForm.docId) return;

    setIsSubmitting(true);
    setAlert(null);

    try {
      let imageUrl = editForm.imageUrl;

      // Upload new image if selected
      if (editImage) {
        const path = `event-images/${Date.now()}-${editImage.name}`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, editImage);

        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            null,
            (error) => {
              console.error("Upload error:", error);
              setAlert({ type: "error", message: "Image upload failed" });
              reject(error);
            },
            async () => {
              imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve();
            }
          );
        });
      }

      // Prepare update data
      const updateData: any = {
        packageName: editForm.packageName,
        fullName: editForm.fullName,
        description: editForm.description,
        imageUrl: imageUrl,
        points: editForm.points,
      };

      if (editForm.date) {
        updateData.date = editForm.date.toISOString();
      }

      // Update document using universal update function
      const result = await updateDocument("Winners", editForm.docId, updateData);

      if (result.success) {
        setAlert({ type: "success", message: "Winner updated successfully!" });
        handleRefresh();
        handleCloseEditDialog();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to update winner." });
      }
    } catch (error) {
      console.error("Error:", error);
      setAlert({ type: "error", message: "An error occurred while updating the winner." });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          {/* Search and Action Buttons */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} gap={2} flexWrap="wrap">
            <TextField
              placeholder="Search by name, ID, package, or points..."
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
            
            <Box display="flex" gap={1}>
              <Fab color="primary" aria-label="add" onClick={handleOpenDialog} size="medium">
                <AddIcon />
              </Fab>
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
                    <RefreshIcon sx={{ width: 40 }} />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Results Count */}
          <Typography variant="body2" color="text.secondary" mb={2}>
            Showing {filteredData.length} of {data.length} results
            {searchTerm && ` for "${searchTerm}"`}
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
                {filteredData.map((row) => (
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
                        {/* Top section: Avatar + Name + Actions */}
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Box display="flex" alignItems="center">
                            <Box
                              sx={{
                                width: 90,
                                height: 90,
                                mr: 2,
                                position: 'relative',
                                cursor: 'pointer',
                                borderRadius: '50%',
                                overflow: 'hidden',
                                '&:hover .mobile-image-overlay': {
                                  opacity: 1,
                                }
                              }}
                              onClick={() => handleOpenImageDialog(row.imageUrl)}
                            >
                              <img
                                src={row.imageUrl}
                                alt={row.fullName}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                }}
                              />
                              <Box
                                className="mobile-image-overlay"
                                sx={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  opacity: 0,
                                  transition: 'opacity 0.2s',
                                }}
                              >
                                <ZoomInIcon sx={{ color: 'white', fontSize: 30 }} />
                              </Box>
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" fontWeight="bold">
                                {row.fullName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {row.packageName}
                              </Typography>
                            </Box>
                          </Box>

                          <Box display="flex" gap={1}>
                            <IconButton onClick={() => handleOpenEditDialog(row)} color="primary" size="small">
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton onClick={() => handleDelete(row)} color="error" size="small">
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>

                        {/* Date & Reward Status */}
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2">
                            {new Date(row.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </Typography>
                          <Box display="flex" alignItems="center">
                            <Chip
                              label={row.rewardStatus || "Un-Paid"}
                              variant="outlined"
                              size="small"
                              sx={{
                                borderColor: row.rewardStatus?.toLowerCase() === "paid" ? "#4caf50" : "#e91e63",
                                color: row.rewardStatus?.toLowerCase() === "paid" ? "#4caf50" : "#e91e63",
                                fontWeight: 600,
                                mr: 1,
                              }}
                            />
                            <Switch
                              size="small"
                              checked={row.rewardStatus?.toLowerCase() === "paid"}
                              onChange={() => handleStatusToggle(row)}
                              color="success"
                            />
                          </Box>
                        </Box>

                        {/* Event ID and User ID */}
                        <Box mb={1}>
                          <Typography variant="body2" gutterBottom>
                            {"Event ID: " + (row.docId ? String(row.docId).substring(0, 6) : "")}
                          </Typography>
                          <Typography variant="body2">
                            {"User ID: " + (row.uid ? String(row.uid).substring(0, 6) : "")}
                          </Typography>
                        </Box>

                        {/* Points */}
                        <Box display="flex" alignItems="center" mb={1}>
                          <Typography variant="body2" fontWeight="medium">
                            Points:
                          </Typography>
                          <Chip
                            label={row.points}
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

                        {/* Description */}
                        <Typography
                          variant="body2"
                          sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}
                        >
                          {row.description}
                        </Typography>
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

          {/* Image Preview Dialog */}
          <Dialog
            open={openImageDialog}
            onClose={handleCloseImageDialog}
            maxWidth="lg"
            fullWidth
            TransitionComponent={Zoom}
            transitionDuration={300}
          >
            <DialogContent sx={{ 
              p: 0, 
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: 400,
              backgroundColor: 'rgba(0,0,0,0.9)'
            }}>
              <IconButton
                onClick={handleCloseImageDialog}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  zIndex: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
              
              {selectedImage && (
                <img
                  src={selectedImage}
                  alt="Preview"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '80vh',
                    objectFit: 'contain',
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          {/* Add Winner Dialog */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>Add New Winner</DialogTitle>
            <DialogContent>
              <Box component="form" noValidate>
                <Stack spacing={3} mt={1}>
                  {/* Avatar Upload */}
                  <Box display="flex" justifyContent="center">
                    <input
                      type="file"
                      accept=".jpg, .jpeg, .png, .gif, .webp,.bmp,.svg"
                      style={{ display: "none" }}
                      ref={fileInputRef}
                      onChange={handleAvatarChange}
                    />
                    <Box position="relative" display="inline-block">
                      <Box
                        sx={{
                          width: isSmallScreen ? 200 : 350,
                          height: isSmallScreen ? 150 : 250,
                          borderRadius: 3,
                          overflow: 'hidden',
                          backgroundColor: '#eee',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px dotted #ccc',
                          position: 'relative',
                          cursor: 'pointer',
                        }}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt="Preview"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: 12,
                            }}
                          />
                        ) : (
                          <Box sx={{ textAlign: 'center', p: 3 }}>
                            <PhotoCameraIcon sx={{ fontSize: 40, color: '#666', mb: 1 }} />
                            <Typography variant="body2" color="text.secondary">
                              Click to upload image
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </Box>

                  {/* User Selection */}
                  <Autocomplete
                    options={userData}
                    getOptionKey={(option) => option.docId}
                    getOptionLabel={(option) => option.fullName}
                    onChange={(_event, value) => {
                      setForm({
                        ...form,
                        fullName: value ? value.fullName : "",
                        points: value ? value.points : "",
                        userId: value ? value.docId : "",
                      });
                      setErrors({ ...errors, fullName: "" });
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select User"
                        name="fullName"
                        error={!!errors.fullName}
                        helperText={errors.fullName}
                        fullWidth
                        required
                        size={isSmallScreen ? "small" : "small"}
                        sx={{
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
                      />
                    )}
                  />

                  <TextField
                    id="userId"
                    label="User ID"
                    name="userId"
                    value={form.userId}
                    onChange={handleChange}
                    error={!!errors.userId}
                    helperText={errors.userId}
                    fullWidth
                    required
                    sx={{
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
                    size={isSmallScreen ? "small" : "medium"}
                  />

                  <TextField
                    label="Full Name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    error={!!errors.fullName}
                    helperText={errors.fullName}
                    fullWidth
                    required
                    sx={{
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
                    size={isSmallScreen ? "small" : "medium"}
                  />

                  <TextField
                    label="Package Name"
                    name="packageName"
                    value={form.packageName}
                    onChange={handleChange}
                    error={!!errors.packageName}
                    helperText={errors.packageName}
                    fullWidth
                    required
                    sx={{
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
                    size={isSmallScreen ? "small" : "medium"}
                  />

                  <TextField
                    label="Points"
                    name="points"
                    type="number"
                    value={form.points}
                    onChange={handleChange}
                    error={!!errors.points}
                    helperText={errors.points}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    sx={{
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
                    required
                    size={isSmallScreen ? "small" : "medium"}
                  />

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Date"
                      value={form.date}
                      onChange={handleDateChange}
                      slotProps={{
                        textField: {
                          name: "date",
                          error: !!errors.date,
                          helperText: errors.date,
                          fullWidth: true,
                          required: true,
                          size: isSmallScreen ? "small" : "medium",
                        },
                      }}
                    />
                  </LocalizationProvider>

                  <TextField
                    label="Description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    error={!!errors.description}
                    helperText={errors.description}
                    fullWidth
                    minRows={4}
                    multiline
                    required
                    size={isSmallScreen ? "small" : "medium"}
                  />
                </Stack>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button
                onClick={handleCloseDialog}
                size={isSmallScreen ? "small" : "medium"}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                variant="contained"
                sx={{
                  backgroundColor: COLORS.deepOrange,
                  borderRadius: 2,
                  fontWeight: 600,
                  letterSpacing: 1,
                  px: 4,
                  py: 1,
                }}
                disabled={isSubmitting}
                size={isSmallScreen ? "small" : "medium"}
              >
                {isSubmitting ? (
                  <CircularProgress size={20} sx={{ color: "white" }} />
                ) : (
                  "Add Winner"
                )}
              </Button>
            </DialogActions>
          </Dialog>

          {/* Edit Winner Dialog */}
          <Dialog
            open={openEditDialog}
            onClose={handleCloseEditDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>Edit Winner</DialogTitle>
            <DialogContent>
              {editForm && (
                <Box component="form" noValidate>
                  <Stack spacing={3} mt={1}>
                    {/* Edit Avatar Upload */}
                    <Box display="flex" justifyContent="center">
                      <input
                        type="file"
                        accept=".jpg, .jpeg, .png, .gif, .webp,.bmp,.svg"
                        style={{ display: "none" }}
                        ref={editFileInputRef}
                        onChange={handleEditAvatarChange}
                      />
                      <Box position="relative" display="inline-block">
                        <Box
                          sx={{
                            width: isSmallScreen ? 200 : 350,
                            height: isSmallScreen ? 150 : 250,
                            borderRadius: 3,
                            overflow: 'hidden',
                            backgroundColor: '#eee',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px dotted #ccc',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          onClick={() => editFileInputRef.current?.click()}
                        >
                          {editAvatarPreview ? (
                            <img
                              src={editAvatarPreview}
                              alt="Preview"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                borderRadius: 12,
                              }}
                            />
                          ) : (
                            <Box sx={{ textAlign: 'center', p: 3 }}>
                              <PhotoCameraIcon sx={{ fontSize: 40, color: '#666', mb: 1 }} />
                              <Typography variant="body2" color="text.secondary">
                                Click to upload image
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </Box>

                    <TextField
                      label="Full Name"
                      name="fullName"
                      value={editForm.fullName || ""}
                      onChange={handleEditChange}
                      fullWidth
                      required
                      sx={{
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
                          },
                        },
                      }}
                      size={isSmallScreen ? "small" : "medium"}
                    />

                    <TextField
                      label="Package Name"
                      name="packageName"
                      value={editForm.packageName || ""}
                      onChange={handleEditChange}
                      fullWidth
                      required
                      sx={{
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
                          },
                        },
                      }}
                      size={isSmallScreen ? "small" : "medium"}
                    />

                    <TextField
                      label="Points"
                      name="points"
                      type="number"
                      value={editForm.points || ""}
                      onChange={handleEditChange}
                      fullWidth
                      InputLabelProps={{
                        shrink: true,
                      }}
                      sx={{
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
                          },
                        },
                      }}
                      required
                      size={isSmallScreen ? "small" : "medium"}
                    />

                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Date"
                        value={editForm.date}
                     //   onChange={handleEditDateChange}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            required: true,
                            size: isSmallScreen ? "small" : "medium",
                          },
                        }}
                      />
                    </LocalizationProvider>

                    <TextField
                      label="Description"
                      name="description"
                      value={editForm.description || ""}
                      onChange={handleEditChange}
                      fullWidth
                      minRows={4}
                      multiline
                      required
                      size={isSmallScreen ? "small" : "medium"}
                    />

                    {/* Status Toggle in Edit */}
                    <FormControlLabel
                      control={
                        <Switch
                          checked={editForm.rewardStatus === "Paid"}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            rewardStatus: e.target.checked ? "Paid" : "Un-Paid"
                          })}
                          color="success"
                        />
                      }
                      label={editForm.rewardStatus === "Paid" ? "Status: Paid" : "Status: Un-Paid"}
                    />
                  </Stack>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button
                onClick={handleCloseEditDialog}
                size={isSmallScreen ? "small" : "medium"}
              >
                Cancel
              </Button>
              <Button
                onClick={handleEditSubmit}
                variant="contained"
                sx={{
                  backgroundColor: COLORS.deepOrange,
                  borderRadius: 2,
                  fontWeight: 600,
                  letterSpacing: 1,
                  px: 4,
                  py: 1,
                }}
                disabled={isSubmitting}
                size={isSmallScreen ? "small" : "medium"}
              >
                {isSubmitting ? (
                  <CircularProgress size={20} sx={{ color: "white" }} />
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Box>
  );
};

export default Winner;