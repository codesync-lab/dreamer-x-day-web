import React, { useState, useEffect } from "react";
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
  Typography,
  
  IconButton,
  Tooltip
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AddIcon from "@mui/icons-material/Add";

import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";

import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllAnnoucements } from "@/app/firebase/getAnnoucementCollections";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";
import { set } from "react-hook-form";

// Document type
type Document = {
  docId: string;
  title: string;
  announcement: string;
  date: Date;
};

// Initial form state
const initialState = {
  title: "",
  announcement: "",
  date: null as Date | null,
};

// Column helper
const columnHelper = createColumnHelper<Document>();

const AnnouncementsForm: React.FC = () => {
  const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
  const [data, setData] = useState<Document[]>([]);
  const [form, setForm] = useState(initialState);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState({ title: "", announcement: "", date: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
    const handleRefresh = () => {
      setRefreshKey(prev => prev + 1);
    };

  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => {
    setForm(initialState);
    setErrors({ title: "", announcement: "", date: "" });
    setOpenDialog(false);
  };

  const handleDelete = async (doc: Document) => {
    if (!doc.docId) return;
    const result = await deleteDocument(doc.docId, "Annoucements");
    if (result.success) {
      setAlert({ type: "success", message: "Document deleted successfully!" });
      fetchSupportData();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete document." });
    }
  };

  const initializedColumns: ColumnDef<Document, any>[] = [
    columnHelper.accessor("title", {
      header: "Title",
      cell: (info) => <strong>{info.getValue()}</strong>,
    }),
    columnHelper.accessor("announcement", {
      header: "Announcement",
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
          }}
          onClick={() => handleDelete(row.original)}
        >
          Delete
        </button>
      ),
    },
  ];

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllAnnoucements();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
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

  const validate = () => {
    let valid = true;
    let newErrors = { title: "", announcement: "", date: "" };
    if (!form.title.trim()) {
      newErrors.title = "Title is required";
      valid = false;
    }
    if (!form.announcement.trim()) {
      newErrors.announcement = "Announcement is required";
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
    const result = await insertCollection("Annoucements", {
      title: form.title,
      announcement: form.announcement,
      date: form.date?.toISOString(),
    });

    if (result.success) {
      setAlert({ type: "success", message: "Data inserted successfully!" });
      fetchSupportData();
      handleCloseDialog();
    } else {
      setAlert({ type: "error", message: result.error || "Something went wrong." });
    }
    setIsSubmitting(false);
  };

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="300px"
        >
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ p: 3, height: "auto" }}>
          {/* FAB Button */}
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
            <Alert
              severity={alert.type}
              sx={{ mb: 2 }}
              onClose={() => setAlert(null)}
            >
              {alert.message}
            </Alert>
          )}

          {/* Table */}
          <TableContainer>
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                <CircularProgress />
              </Box>
            ) : (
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
            )}
          </TableContainer>

          {/* Form Dialog */}
          <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>Create Announcement</DialogTitle>
            <DialogContent>
              <Box component="form" noValidate>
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
                  />
                  <TextField
                    label="Announcement"
                    name="announcement"
                    value={form.announcement}
                    onChange={handleChange}
                    error={!!errors.announcement}
                    helperText={errors.announcement}
                    fullWidth
                    multiline
                    minRows={4}
                    required
                  />
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Announcement Date"
                      value={form.date}
                      onChange={handleDateChange}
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
                {isSubmitting ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Submit"}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Paper>
  );
};

export default AnnouncementsForm;
