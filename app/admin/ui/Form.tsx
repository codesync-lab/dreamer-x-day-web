"use client";

import React, { useRef } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/app/firebase/firebase";
import { v } from "./tokens";

/** Add/edit dialog used by every section: full screen on phones, fixed actions. */
export function FormDialog({
  open,
  title,
  submitLabel,
  busy,
  onClose,
  onSubmit,
  children,
}: {
  open: boolean;
  title: string;
  submitLabel: string;
  busy?: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("sm"));
  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" fullScreen={phone}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers sx={{ borderColor: v.line }}>
        <Box
          component="form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            {children}
          </Stack>
          {/* Lets Enter submit from a single-line field. */}
          <button type="submit" hidden aria-hidden />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={busy} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={busy}
          startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Picks one image and previews it; the upload happens on submit via uploadAdminImage. */
export function ImagePicker({
  preview,
  onPick,
  label = "Image",
}: {
  preview: string | null;
  onPick: (file: File, previewUrl: string) => void;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <Box>
      <Typography variant="body2" sx={{ color: v.muted, mb: 0.75 }}>
        {label}
      </Typography>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onloadend = () => onPick(file, String(reader.result));
          reader.readAsDataURL(file);
        }}
      />
      <Box
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        sx={{
          width: "100%",
          maxWidth: 360,
          aspectRatio: "16 / 10",
          borderRadius: 2,
          border: `1px dashed ${v.lineStrong}`,
          bgcolor: v.raised,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        {preview ? (
          <Box component="img" src={preview} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Stack alignItems="center" spacing={0.5} sx={{ color: v.muted }}>
            <AddPhotoAlternateOutlinedIcon />
            <Typography variant="body2">Choose an image</Typography>
          </Stack>
        )}
      </Box>
    </Box>
  );
}

/** Uploads to the same Storage folders the panel always used, so existing URLs stay valid. */
export async function uploadAdminImage(folder: string, file: File): Promise<string> {
  const path = `${folder}/${Date.now()}-${file.name}`;
  const r = ref(storage, path);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}
