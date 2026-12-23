import React, { useState, useEffect, useRef } from "react";
import { storage } from "@/app/firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import RefreshIcon from "@mui/icons-material/Refresh";
import { getAllUpcommingEvents } from "@/app/firebase/getAllUpcommingEvents";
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
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import AddIcon from "@mui/icons-material/Add";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import DeleteIcon from "@mui/icons-material/Delete";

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

type Document = {
  docId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  type: string;
};

const initialState = {
  title: "",
  date: null as Date | null,
  time: null as Date | null,
  location: "",
  description: "",
  type: "",
};

const columnHelper = createColumnHelper<Document>();

const UpcommingEvents: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');

  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [form, setForm] = useState(initialState);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    description: "",
    type: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const eventTypes = [
    "Conference",
    "Workshop",
    "Seminar",
    "Meetup",
    "Networking",
    "Other"
  ];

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
    setErrors({ title: "", date: "", time: "", location: "", description: "", type: "" });
    setOpenDialog(false);
    setIsSubmitting(false);
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "UpcommingEvents");
    if (result.success) {
      setAlert({ type: "success", message: "Event deleted successfully!" });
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
        columnHelper.accessor("title", {
          header: "Title",
          cell: (info) => (
            <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 150 }}>
              {info.getValue()}
            </Typography>
          ),
          size: isSmallScreen ? 120 : 150,
        }),
        columnHelper.accessor("type", {
          header: "Type",
          cell: (info) => (
            <Chip
              label={info.getValue()}
              variant="outlined"
              sx={{
                borderColor: COLORS.purple,
                color: "white",
                fontWeight: 600,
                bgcolor: COLORS.purple,
              }}
              size={isSmallScreen ? "small" : "medium"}
            />
          ),
          size: 100,
        }),
        columnHelper.accessor("location", {
          header: "Location",
          cell: (info) => (
            <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 250 }}>
              {info.getValue()}
            </Typography>
          ),
          size: isSmallScreen ? 120 : 250,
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
        columnHelper.accessor("time", {
          header: "Time",
          cell: (info) => new Date(info.getValue()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          size: isSmallScreen ? 80 : 100,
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
          col.id !== "description"
        );
      }

      return baseColumns;
    };

    setColumns(initializeColumns());
  }, [isSmallScreen, isMediumScreen, refreshKey]);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllUpcommingEvents();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
      setAlert({ type: "error", message: "Failed to fetch events" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupportData();
  }, [refreshKey]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleDateChange = (date: Date | null) => {
    setForm({ ...form, date });
    setErrors({ ...errors, date: "" });
  };

  const handleTimeChange = (time: Date | null) => {
    setForm({ ...form, time });
    setErrors({ ...errors, time: "" });
  };

  const validate = () => {
    let valid = true;
    let newErrors = {
      title: "",
      date: "",
      time: "",
      location: "",
      description: "",
      type: "",
    };

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
      valid = false;
    }
    if (!form.date) {
      newErrors.date = "Date is required";
      valid = false;
    }
    if (!form.time) {
      newErrors.time = "Time is required";
      valid = false;
    }
    if (!form.location.trim()) {
      newErrors.location = "Location is required";
      valid = false;
    }
    if (!form.description.trim()) {
      newErrors.description = "Description is required";
      valid = false;
    }
    if (!form.type.trim()) {
      newErrors.type = "Event type is required";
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

    try {
      // Format date and time to strings
      const dateString = form.date ? form.date.toISOString() : "";
      const timeString = form.time ? form.time.toISOString() : "";

      // Save event data
      const result = await insertCollection("UpcommingEvents", {
        title: form.title,
        date: dateString,
        time: timeString,
        location: form.location,
        description: form.description,
        type: form.type,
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {data.map((row) => (
                  <Card
                    key={row.docId}
                    sx={{
                      width: '100%',
                      minHeight: 250,
                      borderRadius: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      {/* Top section: Title + Type + Delete */}
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {row.title}
                          </Typography>
                          <Chip
                            label={row.type}
                            variant="outlined"
                            size="small"
                            sx={{
                              borderColor: COLORS.purple,
                              color: "white",
                              fontWeight: 600,
                              bgcolor: COLORS.purple,
                              mt: 1
                            }}
                          />
                        </Box>

                        <IconButton onClick={() => handleDelete(row)} color="error" size="small">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      {/* Date & Time */}
                      <Box display="flex" justifyContent="flex-start" alignItems="flex-start" mb={1}>
                        <Typography variant="body2" sx={{ mr: 1 }}>
                          {new Date(row.date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </Typography>
                        <Typography variant="body2">
                          {new Date(row.time).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Typography>
                      </Box>

                      {/* Event ID */}
                      <Box mb={1}>
                        <Typography variant="body2">
                          {"Event ID: " + (row.docId ? String(row.docId).substring(0, 6) : "")}
                        </Typography>
                      </Box>

                      {/* Location */}
                      <Box mb={1}>
                        <Typography variant="body2">
                          {row.location}
                        </Typography>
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

          {/* Form Dialog */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
            <DialogTitle>Create New Event</DialogTitle>
            <DialogContent>
              <Box component="form" noValidate onSubmit={handleSubmit}>
                <Stack spacing={3} mt={1}>
                  <TextField
                    label="Title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    error={!!errors.title}
                    helperText={errors.title}
                    fullWidth
                    required
                    size={isSmallScreen ? "small" : "medium"}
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

                  <FormControl fullWidth error={!!errors.type} size={isSmallScreen ? "small" : "medium"}>
                    <InputLabel>Event Type</InputLabel>
                    <Select
                      name="type"
                      value={form.type}
                      label="Event Type"
                      onChange={(e) => setForm({ ...form, type: e.target.value as string })}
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
                        },
                      }}
                    >
                      {eventTypes.map((type) => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                    {errors.type && <Box sx={{ color: 'red', fontSize: '0.75rem', mt: 1 }}>{errors.type}</Box>}
                  </FormControl>

                  <TextField
                    label="Location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    error={!!errors.location}
                    helperText={errors.location}
                    fullWidth
                    required
                    size={isSmallScreen ? "small" : "medium"}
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
                          size: isSmallScreen ? "small" : "medium",
                        },
                      }}
                    />
                  </LocalizationProvider>

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <TimePicker
                      label="Event Time"
                      value={form.time}
                      onChange={handleTimeChange}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          required: true,
                          error: !!errors.time,
                          helperText: errors.time,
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
                    multiline
                    rows={4}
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
                  "Create Event"
                )}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Box>
  );
};

export default UpcommingEvents;