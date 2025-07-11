import React, { useState, useEffect, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/app/firebase/firebase";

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
  points:string;
};

const columnHelper = createColumnHelper<Document>();

const Winner: React.FC = () => {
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
          cell: (info) => (
            <Box
              sx={{
                width: isSmallScreen ? 40 : 50,
                height: isSmallScreen ? 40 : 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Avatar
                src={info.getValue()}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </Box>
          ),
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
              <Chip
                label={status}
                variant="outlined"
                sx={{
                  borderColor: isPaid ? "#4caf50" : "#e91e63",
                  color: isPaid ? "#4caf50" : "#e91e63",
                  fontWeight: 600,
                }}
                size={isSmallScreen ? "small" : "medium"}
              />
            );
          },
          size: 100,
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
          id: "delete",
          header: "Actions",
          cell: ({ row }) => (
            <IconButton
              onClick={() => handleDelete(row.original)}
              color="error"
              size="small"
            >
              <DeleteIcon fontSize={isSmallScreen ? "small" : "medium"} />
            </IconButton>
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
      const result = await getAllWinners();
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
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
           <Box display="flex" justifyContent="flex-end" mb={2} gap={2}>
            <Fab color="primary" aria-label="add" onClick={handleOpenDialog}>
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
                  <RefreshIcon sx={{width:40}} />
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
      <Box  key={row.docId}>
        <Card
          sx={{
            width: '100%',
            height: '100%',
            borderRadius: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <CardContent sx={{ p: 2 }}>
            {/* Top section: Avatar + Name + Delete */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box display="flex" alignItems="center">
                <Avatar
                  src={row.imageUrl}
                  sx={{ width: 90, height: 90, mr: 2 }}
                />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {row.fullName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {row.packageName}
                  </Typography>
                </Box>
              </Box>

              <IconButton onClick={() => handleDelete(row)} color="error" size="small">
                <DeleteIcon fontSize="small" />
              </IconButton>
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
              <Chip
                label={row.rewardStatus || "Un-Paid"}
                variant="outlined"
                size="small"
                sx={{
                  borderColor: row.rewardStatus?.toLowerCase() === "paid" ? "#4caf50" : "#e91e63",
                  color: row.rewardStatus?.toLowerCase() === "paid" ? "#4caf50" : "#e91e63",
                  fontWeight: 600,
                }}
              />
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
              <MUITable >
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

          {/* Form Dialog */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>Winner Form</DialogTitle>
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
                        }}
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
                          <span></span>
                        )}

                        <IconButton
                          onClick={() => fileInputRef.current?.click()}
                          sx={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            backgroundColor: "white",
                            border: "1px solid #ccc",
                            "&:hover": {
                              backgroundColor: "#f5f5f5",
                            },
                          }}
                        >
                          <AddIcon fontSize="small" />
                        </IconButton>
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
                  "Submit"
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