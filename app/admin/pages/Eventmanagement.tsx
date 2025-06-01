import React, { useState, useEffect, useRef, ChangeEvent } from "react";
import { storage } from "@/app/firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import RefreshIcon from "@mui/icons-material/Refresh";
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
  Avatar,
  IconButton,
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";

import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";

import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllEvents } from "@/app/firebase/getAllEvents";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";

type Document = {
  docId: string;
  title: string;
  subTitle: string;
  location: string;
  description: string;
  imageUrl: string;
  date: Date;
};

const initialState = {
  title: "",
  subtitle: "",
  description: "",
  location: "",
  date: null as Date | null,
};

const columnHelper = createColumnHelper<Document>();

const EventManagement: React.FC = () => {
  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [form, setForm] = useState(initialState);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState({ 
    title: "", 
    subtitle: "", 
    date: "", 
    location: "", 
    description: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenDialog = () => setOpenDialog(true);
  
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleCloseDialog = () => {
    setForm(initialState);
    setErrors({ title: "", subtitle: "", date: "", location: "", description: "" });
    setAvatarPreview(null);
    setImage(null);
    setUploadProgress(0);
    setOpenDialog(false);
    setIsSubmitting(false);
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "EventManagement");
    if (result.success) {
      setAlert({ type: "success", message: "Event deleted successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete event." });
    }
  };

  const initializedColumns: ColumnDef<Document, any>[] = [
    columnHelper.accessor("title", {
      header: "Title",
      cell: (info) => <strong>{info.getValue()}</strong>,
    }),
    columnHelper.accessor("subTitle", {
      header: "Sub-Title",
    }),
    columnHelper.accessor("location", {
      header: "Location",
    }),
    columnHelper.accessor("description", {
      header: "Description",
    }),
    columnHelper.accessor("date", {
      header: "Date",
      cell: (info) =>
        new Date(info.getValue()).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    }),
    {
      id: "delete",
      header: "Actions",
      cell: ({ row }) => (
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={() => handleDelete(row.original)}
        >
          Delete
        </Button>
      ),
    },
  ];

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllEvents();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
      setAlert({ type: "error", message: "Failed to fetch events" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setColumns(initializedColumns);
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

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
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
    let newErrors = { title: "", subtitle: "", date: "", location: "", description: "" };

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
      valid = false;
    }
    if (!form.subtitle.trim()) {
      newErrors.subtitle = "Sub-Title is required";
      valid = false;
    }
    if (!form.description.trim()) {
      newErrors.description = "Description is required";
      valid = false;
    }
    if (!form.location.trim()) {
      newErrors.location = "Location is required";
      valid = false;
    }
    if (!form.date) {
      newErrors.date = "Date is required";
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
      // Upload image if selected
      if (image) {
        const path = `event-images/${Date.now()}-${image.name}`;
        const storageRef = ref(storage, path);
        
        const uploadTask = uploadBytesResumable(storageRef, image);
        
        // Wait for upload to complete
        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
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

      // Save event data
      const result = await insertCollection("EventManagement", {
        title: form.title,
        subTitle: form.subtitle,
        description: form.description,
        location: form.location,
        imageUrl: imageUrl,
        date: form.date?.toISOString(),
      });

      if (result.success) {
        setAlert({ type: "success", message: "Event added successfully!" });
        handleRefresh();
        handleCloseDialog();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to add event." });
      }
    } catch (error) {
      console.error("Error:", error);
      setAlert({ type: "error", message: "An error occurred while saving the event" });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Paper sx={{ width: "100%", overflow: "hidden" }}>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ p: 3, height: "auto" }}>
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

          {/* Table */}
          <TableContainer>
            <MUITable>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableCell key={header.id}>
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
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </MUITable>
          </TableContainer>

          {/* Form Dialog */}
          <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>Create New Event</DialogTitle>
            <DialogContent>
              <Box component="form" noValidate onSubmit={handleSubmit}>
                <Stack spacing={3} mt={1}>
                  {/* Image Upload */}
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
                          width: 350,
                          height: 250,
                          borderRadius: 3,
                          overflow: 'hidden',
                          backgroundColor: '#eee',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px dotted #ccc',  // changed border to dotted
                          position: 'relative',       // ensure IconButton can be absolutely positioned inside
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
                            top: "50%",               // center vertically
                            left: "50%",              // center horizontally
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

                  {/* Form Fields */}
                  <TextField
                    label="Title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    error={!!errors.title}
                    helperText={errors.title}
                    fullWidth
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
                  />

                  <TextField
                    label="Sub-Title"
                    name="subtitle"
                    value={form.subtitle}
                    onChange={handleChange}
                    error={!!errors.subtitle}
                    helperText={errors.subtitle}
                    fullWidth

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
                  />

                  <TextField
                    label="Location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    error={!!errors.location}
                    helperText={errors.location}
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
                    fullWidth
                    required
                  />

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Event Date"
                      value={form.date}
                      onChange={handleDateChange}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          required: true,
                          error: !!errors.date,
                          helperText: errors.date,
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
                    multiline
                    rows={4}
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
                  />
                </Stack>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button
                onClick={handleSubmit}
                variant="contained"
                sx={{
                  backgroundColor: COLORS.deepOrange,
                  "&:hover": {
                    backgroundColor: COLORS.deepOrange,
                  },
                }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Create Event"
                )}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Paper>
  );
};

export default EventManagement;