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
  Tooltip,
  Card,
  CardContent,
  useMediaQuery,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  ColumnDef,
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import { insertCollection } from "@/app/firebase/insertCollection";
import { getAllContact } from "@/app/firebase/getAllContactUs";
import { deleteDocument } from "@/app/firebase/deleteDoc";
import COLORS from "@/app/helpers/constants";

type Document = {
  docId:string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt:string;
};

const initialState = {
  title: "",
  announcement: "",
  date: null as Date | null,
};

const columnHelper = createColumnHelper<Document>();

const ContactUsForm: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const isMediumScreen = useMediaQuery('(max-width:900px)');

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
    const result = await deleteDocument(doc.docId, "ContactUs");
    if (result.success) {
      setAlert({ type: "success", message: "Document deleted successfully!" });
      fetchSupportData();
    } else {
      setAlert({ type: "error", message: result.error || "Failed to delete document." });
    }
  };

  useEffect(() => {
    const initializeColumns = () => {
      const baseColumns: ColumnDef<Document, any>[] = [
        columnHelper.accessor("docId", {
          header: "Id",
          cell: (info) => {
            const uid = info.getValue();
            return typeof uid === 'string' || typeof uid === 'number'
              ? String(uid).substring(0, 6)
              : '';
          },
          size: isSmallScreen ? 80 : 100,
        }),
        columnHelper.accessor("name", {
          header: "Name",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 200 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
         size: isSmallScreen ? 100 : 120,
        }),
          columnHelper.accessor("email", {
          header: "Email",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 200 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
         size: isSmallScreen ? 100 : 120,
        }),
         columnHelper.accessor("subject", {
          header: "Subject",
          cell: (info) => (
            <Tooltip title={info.getValue()}>
              <Typography noWrap sx={{ maxWidth: isSmallScreen ? 100 : 200 }}>
                {info.getValue()}
              </Typography>
            </Tooltip>
          ),
         size: isSmallScreen ? 100 : 120,
        }),
        columnHelper.accessor("createdAt", {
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
          col.id !== "Contact Us"
        );
      }

      return baseColumns;
    };

    setColumns(initializeColumns());
  }, [isSmallScreen, isMediumScreen, refreshKey]);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const result = await getAllContact();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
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
    <Box component={isSmallScreen ? "div" : Paper} sx={{ width: "100%", overflow: "hidden", p: isSmallScreen ? 1 : 3 }}>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ height: "auto" }}>
          {/* Action Buttons */}
       <Box display="flex" justifyContent="flex-end" alignItems="center" p={2}>
           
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
    bgcolor: "background.paper",
    '&::-webkit-scrollbar': {
      width: '6px',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'rgba(0,0,0,0.2)',
      borderRadius: '3px',
    },
    p: 1
  }}
>
  <Stack spacing={2}>
    {data.map((row) => (
      <Card 
        key={row.docId} 
        sx={{
          width: '100%',
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box 
            display="flex" 
            justifyContent="space-between" 
            alignItems="flex-start"
            gap={2}
          >
            <Box flexGrow={1}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                {row.docId}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <Box component="span" display="block">Name: {row.name}</Box>
                <Box component="span" display="block">Email: {row.email}</Box>
                <Box component="span" display="block">Subject: {row.subject}</Box>
                <Box component="span" display="block">Message: {row.message}</Box>
              </Typography>
              <Typography variant="caption" color="text.secondary" mt={1} display="block">
                {new Date(row.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </Typography>
            </Box>
            <IconButton
              onClick={() => handleDelete(row)}
              color="error"
              size="small"
              sx={{ mt: -0.5 }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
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

          {/* Form Dialog */}
          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isSmallScreen}
          >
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
                          size: isSmallScreen ? "small" : "medium",
                        },
                      }}
                    />
                  </LocalizationProvider>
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

export default ContactUsForm;