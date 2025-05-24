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
    Select,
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
    category: "Sponser",

};

const columnHelper = createColumnHelper<Document>();

const SponserPartner: React.FC = () => {
    const [columns, setColumns] = useState<ColumnDef<Document>[]>([]);
    const [data, setData] = useState<Document[]>([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [form, setForm] = useState(initialState);
    const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [errors, setErrors] = useState({
        title: "",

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
        setErrors({ title: "", });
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
            setAlert({ type: "error", message: result.error || "Failed to delete event." });
        }
    };

    const initializedColumns: ColumnDef<Document, any>[] = [
        columnHelper.accessor("docId", {
            header: "Doc Id",
           
        }),
        columnHelper.accessor("title", {
            header: "title",
        }),
        columnHelper.accessor("category", {
            header: "Category",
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
            const result = await getAllSponPart();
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
            const result = await insertCollection("Sponser$Partner", {
                title: form.title,
                category: form.category,

                imageUrl: imageUrl,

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
                                    <Box display="flex" justifyContent="center" flexDirection="column" alignItems="center">
                                        <input
                                            type="file"
                                            accept=".jpg, .jpeg, .png, .gif, .webp,.bmp,.svg"
                                            style={{ display: "none" }}
                                            ref={fileInputRef}
                                            onChange={handleAvatarChange}
                                        />
                                        <Box position="relative" display="inline-block">
                                            <Avatar
                                                src={avatarPreview || undefined}
                                                sx={{ width: 150, height: 150 }}
                                            />
                                            <IconButton
                                                onClick={() => fileInputRef.current?.click()}
                                                sx={{
                                                    position: "absolute",
                                                    bottom: 0,
                                                    right: 0,
                                                    backgroundColor: "white",
                                                    border: "1px solid #ccc",
                                                    "&:hover": {
                                                        backgroundColor: "#f5f5f5",
                                                    },
                                                }}
                                            >
                                                <PhotoCameraIcon fontSize="small" />
                                            </IconButton>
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
                                    >
                                        <option value="" disabled>
                                            Sponser
                                        </option>
                                        <option value="Sponsor">Sponsor</option>
                                        <option value="Partner">Partner</option>
                                    </Select>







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

export default SponserPartner;