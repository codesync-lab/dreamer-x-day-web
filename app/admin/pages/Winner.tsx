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
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Avatar,
  IconButton,
  Autocomplete,
  Tooltip,
  Chip
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import { getUsers } from "@/app/firebase/getAllUsers";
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

import { set } from "react-hook-form";
import { get } from "http";
import { doc } from "firebase/firestore";

type Document = {
  docId: string;
  packageName: string;
  fullName: string;
  description: string;
  imageUrl: string;
  date: Date;
  uid: string;
  points: string;
  rewardStatus?: string; // Optional field for reward status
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
  uid: string;
  fullName: string;
  email: string;
  points: string;
};

const columnHelper = createColumnHelper<Document>();

const Winner: React.FC = () => {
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

  const initializedColumns: ColumnDef<Document, any>[] = [
    columnHelper.accessor("docId", {
      header: "Event ID",
      cell: (info) => {
        const uid = info.getValue(); // this gets the actual uid value
        // Ensure it's a string and show only the first 6 digits
        return typeof uid === 'string' || typeof uid === 'number'
          ? String(uid).substring(0, 6)
          : '';
      },

    }),
    columnHelper.accessor('uid', {
      header: 'User ID',
      cell: (info) => {
        const uid = info.getValue(); // this gets the actual uid value
        // Ensure it's a string and show only the first 6 digits
        return typeof uid === 'string' || typeof uid === 'number'
          ? String(uid).substring(0, 6)
          : '';
      },
    }),
    columnHelper.accessor("fullName", {
      header: "Full Name",
    }),
    columnHelper.accessor("packageName", {
      header: "Package Name",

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
              borderColor: COLORS.purple,  // Green or Pink border
              color: "white",        // Matching text color
              fontWeight: 600,
              bgcolor: COLORS.purple,
            }}
          />
        );
      },
    }),
    columnHelper.accessor("rewardStatus", {
      header: "Reward Status",
      cell: (info) => {
        const status = info.getValue();
        const isPaid = status.toLowerCase() === "paid";

        return (
          <Chip
            label={status}
            variant="outlined"
            sx={{
              borderColor: isPaid ? "#4caf50" : "#e91e63",  // Green or Pink border
              color: isPaid ? "#4caf50" : "#e91e63",        // Matching text color
              fontWeight: 600,
            }}
          />
        );
      },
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
        <button
          style={{
            color: "white",
            backgroundColor: "red",
            padding: "4px 8px",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
          onClick={() => handleDelete(row.original)}
        >
          Delete
        </button>
      ),
    },
  ];

  const fetchSupportData = async () => {
    try {
      const result = await getAllWinners();
      const resultUserData = await getUsers();
      setUserData(resultUserData);
      console.log("User Data: ", resultUserData);
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
      setAlert({ type: "error", message: "Failed to fetch data" });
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

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
       setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        console.log("Avatar Picked Image is :" + reader.result);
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
    if (!form.points) {  // checks for 0, null, undefined, ''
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
           // setUploadProgress(progress);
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

    // Save winner data with uploaded imageUrl
    const result = await insertCollection("Winners", {
      packageName: form.packageName,
      fullName: form.fullName,
      description: form.description,
      imageUrl: imageUrl,
      date: form.date?.toISOString(),
      points:form.points,
      uid:form.userId,
      rewardStatus: "Un-Paid", // Default status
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
  //  setUploadProgress(0);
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
                  <TableRow key={row.id}>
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
                        userId: value ? value.uid : "",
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
                    label="uid"
                    name="userId"
                    value={form.userId}
                    onChange={handleChange}
                    error={!!errors.userId}
                    helperText={errors.userId}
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
                  />

                  <TextField
                    label="Package Name"
                    name="packageName"
                    value={form.packageName}
                    onChange={handleChange}
                    error={!!errors.packageName}
                    helperText={errors.packageName}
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
                  />

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Date"
                      value={form.date}
                      onChange={handleDateChange}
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
                      slotProps={{
                        textField: {
                          name: "date",
                          error: !!errors.date,
                          helperText: errors.date,
                          fullWidth: true,
                          required: true,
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
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&.Mui-focused': {
                          outline: 'none',
                          boxShadow: 'none',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'blue',
                            borderWidth: '1px',
                          },
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'gray',
                          borderWidth: '1px',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'blue',
                        },
                        '& textarea': {
                          '&:focus': {
                            outline: 'none',
                          },
                        },
                      },
                      '& .MuiOutlinedInput-input': {
                        '&:focus': {
                          outline: 'none',
                          boxShadow: 'none',
                        },
                      },
                    }}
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
                  borderRadius: 2,
                  fontWeight: 600,
                  letterSpacing: 1,
                  px: 4,
                  py: 1,
                }}
                disabled={isSubmitting}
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
    </Paper>
  );
};

export default Winner;