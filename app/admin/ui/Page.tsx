"use client";

import React from "react";
import { Alert, Box, Chip, IconButton, InputAdornment, Paper, Stack, TextField, Tooltip, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { v } from "./tokens";

/**
 * Section layout: an intro line with the section's actions, optional notes,
 * then one card holding the toolbar (filters/search) and the list.
 * The section's title is the console top bar's <h1>, so it isn't repeated here.
 */
export function Section({
  intro,
  actions,
  notes,
  toolbar,
  children,
}: {
  intro?: React.ReactNode;
  actions?: React.ReactNode;
  notes?: React.ReactNode;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      {(intro || actions) && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
        >
          {intro ? (
            <Typography variant="body2" sx={{ color: v.muted, maxWidth: 760 }}>
              {intro}
            </Typography>
          ) : (
            <span />
          )}
          {actions && (
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end" flexShrink={0}>
              {actions}
            </Stack>
          )}
        </Stack>
      )}
      {notes}
      <Paper
        variant="outlined"
        sx={{ borderColor: v.line, bgcolor: v.surface, overflow: "hidden", minWidth: 0 }}
      >
        {toolbar && (
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", md: "center" }}
            sx={{ p: 1.5, borderBottom: `1px solid ${v.line}`, flexWrap: "wrap", rowGap: 1.5 }}
          >
            {toolbar}
          </Stack>
        )}
        {children}
      </Paper>
    </Stack>
  );
}

/** A plain, neutral note. Info/warning tone comes from the icon and text, never a coloured stripe. */
export function Note({
  severity = "info",
  title,
  children,
}: {
  severity?: "info" | "warning" | "error";
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <Alert
      severity={severity}
      variant="outlined"
      sx={{
        borderColor: v.line,
        bgcolor: v.surface,
        color: v.fgSoft,
        "& .MuiAlert-icon": {
          color: severity === "warning" ? v.warningInk : severity === "error" ? v.dangerInk : v.infoInk,
        },
      }}
    >
      {title && (
        <Typography fontWeight={600} fontSize={14} sx={{ color: v.fg, mb: 0.25 }}>
          {title}
        </Typography>
      )}
      <Box sx={{ fontSize: 14 }}>{children}</Box>
    </Alert>
  );
}

export function RefreshButton({ onClick, busy }: { onClick: () => void; busy?: boolean }) {
  return (
    <Tooltip title="Reload">
      <span>
        <IconButton
          onClick={onClick}
          disabled={busy}
          aria-label="Reload"
          sx={{ border: `1px solid ${v.line}`, borderRadius: 2, color: v.muted }}
        >
          <RefreshIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
  );
}

export type Tone = "neutral" | "success" | "danger" | "warning" | "info" | "primary";

const TONES: Record<Tone, { fg: string; bg: string }> = {
  neutral: { fg: v.muted, bg: v.raised },
  success: { fg: v.successInk, bg: v.successSoft },
  danger: { fg: v.dangerInk, bg: v.dangerSoft },
  warning: { fg: v.warningInk, bg: v.warningSoft },
  info: { fg: v.infoInk, bg: v.infoSoft },
  primary: { fg: v.primaryInk, bg: v.primarySoft },
};

export function StatusChip({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <Chip
      label={label}
      size="small"
      sx={{ color: t.fg, bgcolor: t.bg, fontWeight: 600, height: 24, borderRadius: 1.5 }}
    />
  );
}

/** Monospace short id with the full value on hover. */
export function Mono({ value, full }: { value: string; full?: string }) {
  return (
    <Tooltip title={full ?? value}>
      <Box component="span" sx={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13, color: v.fgSoft }}>
        {value}
      </Box>
    </Tooltip>
  );
}

export function Muted({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ color: v.muted, fontSize: 13 }}>
      {children}
    </Box>
  );
}

/** Label/value grid used inside expanded rows and detail dialogs. */
export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <Box
      component="dl"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(96px, auto) minmax(0, 1fr)", sm: "160px minmax(0, 1fr)" },
        columnGap: 2,
        rowGap: 1,
        m: 0,
      }}
    >
      {items.map(([k, val]) => (
        <React.Fragment key={k}>
          <Typography component="dt" variant="body2" sx={{ color: v.muted }}>
            {k}
          </Typography>
          <Box component="dd" sx={{ m: 0, minWidth: 0, overflowWrap: "anywhere", fontSize: 14, color: v.fg, whiteSpace: "pre-wrap" }}>
            {val}
          </Box>
        </React.Fragment>
      ))}
    </Box>
  );
}

/**
 * Search box for lists that are searched client-side (the loaded rows only),
 * so it filters on every keystroke and never queries Firestore.
 */
export function SearchField({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      sx={{ flex: 1, minWidth: 0 }}
      inputProps={{ "aria-label": label }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon fontSize="small" />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position="end">
            <IconButton size="small" onClick={() => onChange("")} aria-label="Clear search">
              <ClearIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : undefined,
      }}
    />
  );
}
