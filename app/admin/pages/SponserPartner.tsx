import React, { useState, useEffect, useRef, ChangeEvent } from "react";
import { storage } from "@/app/firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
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
  Select,
  Typography,
  Chip,
  useMediaQuery,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import DeleteIcon from "@mui/icons-material/Delete";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllSponPart } from "@/app/firebase/getAllSponPart";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";

type Document = {
  docId: string;
  title: string;
  category: string;
  imageUrl: string;
};

const initialState = {
  title: "",
  category: "Sponsor",
};

const columnHelper = createColumnHelper<Document>();

const SponserPartner: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');
  
  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [form, setForm] = useState(initialState);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState({
    title: "",
    category: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenDialog = () => setOpenDialog(true);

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

  const handleCloseDialog = () => {
    setForm(initialState);
    setErrors({ title: "", category: "" });
    setAvatarPreview(null);
    setImage(null);
    setUploadProgress(0);
    setOpenDialog(false);
    setIsSubmitting(false);
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "Sponser$Partner");
    if (result.success) {
      setAlert({ type: "success", message: "Deleted successfully!" });
      handleRefresh();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete document." });
    }
  };

  const initializeColumns = () => {
    const baseColumns: ColumnDef<Document, any>[] = [
      columnHelper.accessor("docId", {
        header: "Doc ID",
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
          <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
            {info.getValue()}
          </Typography>
        ),
        size: isSmallScreen ? 120 : 150,
      }),
      columnHelper.accessor("category", {
        header: "Category",
        cell: (info) => {
          const category = info.getValue();
          return (
            <Chip
              label={category}
              variant="outlined"
              sx={{
                borderColor: category === "Sponsor" ? COLORS.purple : COLORS.deepOrange,
                color: "white",
                fontWeight: 600,
                bgcolor: category === "Sponsor" ? COLORS.purple : COLORS.deepOrange,
              }}
              size={isSmallScreen ? "small" : "medium"}
            />
          );
        },
        size: 120,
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
      return baseColumns.filter(col => col.id !== "docId");
    }

    return baseColumns;
  };

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllSponPart();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
      setAlert({ type: "error", message: "Failed to fetch data" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setColumns(initializeColumns());
    fetchSupportData();
  }, [refreshKey, isSmallScreen, isMediumScreen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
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
    let newErrors = { title: "", category: "" };

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
      valid = false;
    }
    if (!form.category.trim()) {
      newErrors.category = "Category is required";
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
        const path = `sponser-images/${Date.now()}-${image.name}`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, image);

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

      const result = await insertCollection("Sponser$Partner", {
        title: form.title,
        category: form.category,
        imageUrl: imageUrl,
      });

      if (result.success) {
        setAlert({ type: "success", message: "Document added successfully!" });
        handleRefresh();
        handleCloseDialog();
      } else {
        setAlert({ type: "error", message: result.error || "Failed to add document." });
      }
    } catch (error) {
      console.error("Error:", error);
      setAlert({ type: "error", message: "An error occurred while saving the document." });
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {data.map((row) => (
                  <Box
                    key={row.docId}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      backgroundColor: 'background.paper',
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Box display="flex" alignItems="center">
                        <Avatar
                          src={row.imageUrl}
                          sx={{ width: 60, height: 60, mr: 2 }}
                        />
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {row.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {row.category}
                          </Typography>
                        </Box>
                      </Box>

                      <IconButton onClick={() => handleDelete(row)} color="error" size="small">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">
                        {"Doc ID: " + (row.docId ? String(row.docId).substring(0, 6) : "")}
                      </Typography>
                      <Chip
                        label={row.category}
                        variant="outlined"
                        sx={{
                          borderColor: row.category === "Sponsor" ? COLORS.purple : COLORS.deepOrange,
                          color: "white",
                          fontWeight: 600,
                          bgcolor: row.category === "Sponsor" ? COLORS.purple : COLORS.deepOrange,
                        }}
                        size="small"
                      />
                    </Box>
                  </Box>
                ))}
              </Box>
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

          {/* Form Dialog */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>Add Sponsor/Partner</DialogTitle>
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

                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <Box width="100%" mt={1}>
                      <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                        <CircularProgress variant="determinate" value={uploadProgress} />
                      </Box>
                      <Box textAlign="center" mt={1}>
                        Uploading: {Math.round(uploadProgress)}%
                      </Box>
                    </Box>
                  )}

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

                  <Select
                    native
                    name="category"
                    value={form.category}
                    onChange={(event) => {
                      const { name, value } = event.target as HTMLSelectElement;
                      setForm((prev) => ({ ...prev, [name]: value }));
                      setErrors((prev) => ({ ...prev, [name]: "" }));
                    }}
                    fullWidth
                    required
                    error={!!errors.category}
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
                  >
                    <option value="Sponsor">Sponsor</option>
                    <option value="Partner">Partner</option>
                  </Select>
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

export default SponserPartner;