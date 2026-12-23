import React, { useState, useEffect, useRef, ChangeEvent } from "react";
import { storage } from "@/app/firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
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
  Tooltip,
  Typography,
  Card,
  CardContent,
  TableContainer,
  useMediaQuery,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import { updateDocument } from "@/app/firebase/updateDocutments"; // You'll need to create this
import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllBlogs } from "@/app/firebase/getAllBlogs";

import COLORS from "@/app/helpers/constants";

type Document = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: Date;
};

const initialState = {
  title: "",
  description: "",
  imageUrl: "",
  date: null as Date | null,
};

const columnHelper = createColumnHelper<Document>();

const BlogManagement: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');

  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [form, setForm] = useState(initialState);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState({
    title: "",
    description: "",
    date: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [editingBlog, setEditingBlog] = useState<Document | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenDialog = () => {
    setIsEditing(false);
    setEditingBlog(null);
    setForm(initialState);
    setImagePreview(null);
    setImage(null);
    setErrors({
      title: "",
      description: "",
      date: "",
    });
    setOpenDialog(true);
  };

  const handleEditBlog = (blog: Document) => {
    setIsEditing(true);
    setEditingBlog(blog);
    setForm({
      title: blog.title,
      description: blog.description,
      imageUrl: blog.imageUrl,
      date: new Date(blog.date),
    });
    setImagePreview(blog.imageUrl);
    setImage(null);
    setErrors({
      title: "",
      description: "",
      date: "",
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setForm(initialState);
    setErrors({
      title: "",
      description: "",
      date: "",
    });
    setImagePreview(null);
    setImage(null);
    setEditingBlog(null);
    setIsEditing(false);
    setOpenDialog(false);
    setIsSubmitting(false);
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await fetchBlogData();
      setAlert({ type: "success", message: "Data refreshed successfully!" });
    } catch (error) {
      setAlert({ type: "error", message: "Failed to refresh data" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    
    if (!confirm(`Are you sure you want to delete "${doc.title}"? This action cannot be undone.`)) {
      return;
    }
    
    const result = await deleteDocument(doc.docId, "BlogManagement");
    if (result.success) {
      setAlert({ type: "success", message: "Blog deleted successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete blog." });
    }
  };

  useEffect(() => {
    const initializeColumns = () => {
      const baseColumns: ColumnDef<Document, any>[] = [
        columnHelper.accessor("docId", {
          header: "Blog ID",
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
        columnHelper.accessor("title", {
          header: "Title",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 120 : 200 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
          size: isSmallScreen ? 150 : 200,
        }),
        columnHelper.accessor("description", {
          header: "Description",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 150 : 300 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
          size: isSmallScreen ? 200 : 300,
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
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton
                onClick={() => handleEditBlog(row.original)}
                color="primary"
                size="small"
                sx={{
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.04)',
                  }
                }}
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
          size: 100,
        },
      ];

      if (isMediumScreen) {
        return baseColumns.filter(col =>
          col.id !== "docId" &&
          col.id !== "description"
        );
      }

      return baseColumns;
    };

    setColumns(initializeColumns());
  }, [isSmallScreen, isMediumScreen, refreshKey]);

  const fetchBlogData = async () => {
    try {
      const result = await getAllBlogs();
      setData(result);
    } catch (error) {
      console.error("Error fetching blog data:", error);
      setAlert({ type: "error", message: "Failed to fetch blog data" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogData();
  }, [refreshKey]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleDateChange = (date: Date | null) => {
    setForm({ ...form, date });
    setErrors({ ...errors, date: "" });
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    let valid = true;
    let newErrors = {
      title: "",
      description: "",
      date: "",
    };

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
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

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setAlert(null);

    let imageUrl = form.imageUrl;

    try {
      // Upload new image if selected
      if (image) {
        const path = `blog-images/${Date.now()}-${image.name}`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, image);

        imageUrl = await new Promise<string>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            null,
            (error) => {
              console.error("Upload error:", error);
              setAlert({ type: "error", message: "Image upload failed" });
              reject(error);
            },
            async () => {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            }
          );
        });
      }

      const blogData = {
        title: form.title,
        description: form.description,
        imageUrl: imageUrl,
        date: form.date?.toISOString(),
      };

      let result;
      if (isEditing && editingBlog) {
        // Update existing blog
        result = await updateDocument("BlogManagement", editingBlog.docId, blogData);
        if (result.success) {
          setAlert({ type: "success", message: "Blog updated successfully!" });
        }
      } else {
        // Add new blog
        result = await insertCollection("BlogManagement", blogData);
        if (result.success) {
          setAlert({ type: "success", message: "Blog added successfully!" });
        }
      }

      if (result.success) {
        handleRefresh();
        handleCloseDialog();
      } else {
        setAlert({ type: "error", message: result.error || `Failed to ${isEditing ? 'update' : 'add'} blog.` });
      }
    } catch (error) {
      console.error("Error:", error);
      setAlert({ type: "error", message: `An error occurred while ${isEditing ? 'updating' : 'saving'} the blog.` });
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
                  <RefreshIcon sx={{ width: 40 }} />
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
              <Stack spacing={2}>
                {data.map((row) => (
                  <Card
                    key={row.docId}
                    sx={{
                      width: '100%',
                      height: '100%',
                      minWidth: "300px",
                      borderRadius: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      {/* Top section: Image + Title + Actions */}
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box display="flex" alignItems="center" flex={1}>
                          <Avatar
                            src={row.imageUrl}
                            sx={{ width: 90, height: 90, mr: 2 }}
                          />
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {row.title}
                            </Typography>
                          </Box>
                        </Box>

                        <Box display="flex" gap={1}>
                          <IconButton 
                            onClick={() => handleEditBlog(row)} 
                            color="primary" 
                            size="small"
                            sx={{
                              '&:hover': {
                                backgroundColor: 'rgba(25, 118, 210, 0.04)',
                              }
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(row)} color="error" size="small">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Date */}
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2">
                          {new Date(row.date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ID: {row.docId ? String(row.docId).substring(0, 6) : ""}
                        </Typography>
                      </Box>

                      {/* Description */}
                      <Typography
                        variant="body2"
                        sx={{ 
                          whiteSpace: 'pre-wrap', 
                          overflowWrap: 'break-word',
                          mt: 1
                        }}
                      >
                        {row.description.length > 200 
                          ? `${row.description.substring(0, 200)}...` 
                          : row.description}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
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

          {/* Form Dialog - Updated for Edit Mode */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>
              {isEditing ? "Edit Blog" : "Add New Blog"}
            </DialogTitle>
            <DialogContent>
              <Box component="form" noValidate>
                <Stack spacing={3} mt={1}>
                  {/* Image Upload */}
                  <Box display="flex" justifyContent="center">
                    <input
                      type="file"
                      accept=".jpg, .jpeg, .png, .gif, .webp,.bmp,.svg"
                      style={{ display: "none" }}
                      ref={fileInputRef}
                      onChange={handleImageChange}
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
                          '&:hover': {
                            opacity: 0.9,
                          },
                        }}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Preview"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: 12,
                            }}
                          />
                        ) : (
                          <Box textAlign="center" p={2}>
                            <PhotoCameraIcon sx={{ fontSize: 40, color: '#999', mb: 1 }} />
                            <Typography variant="caption" color="text.secondary" display="block">
                              Click to upload image
                            </Typography>
                          </Box>
                        )}

                        {imagePreview && (
                          <IconButton
                            onClick={(e) => {
                              e.stopPropagation();
                              setImagePreview(null);
                              setImage(null);
                              if (isEditing) {
                                setForm({ ...form, imageUrl: "" });
                              }
                            }}
                            sx={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              backgroundColor: "rgba(0,0,0,0.5)",
                              color: "white",
                              "&:hover": {
                                backgroundColor: "rgba(0,0,0,0.7)",
                              },
                            }}
                            size="small"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                  </Box>

                  <TextField
                    label="Title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    error={!!errors.title}
                    helperText={errors.title}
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
                    minRows={6}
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
                  '&:hover': {
                    backgroundColor: COLORS.deepOrange || COLORS.deepOrange,
                  }
                }}
                disabled={isSubmitting}
                size={isSmallScreen ? "small" : "medium"}
              >
                {isSubmitting ? (
                  <CircularProgress size={20} sx={{ color: "white" }} />
                ) : (
                  isEditing ? "Update" : "Submit"
                )}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Box>
  );
};

export default BlogManagement;