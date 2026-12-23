"use client";

import React, { useState } from "react";
import { Avatar, Box, Button, FormControl, FormHelperText, IconButton, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { collection, deleteDoc, doc, orderBy, query, updateDoc, type DocumentData } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { insertCollection } from "@/app/firebase/insertCollection";
import DataList, { type Column } from "../ui/DataList";
import { Facts, RefreshButton, Section } from "../ui/Page";
import { FormDialog, ImagePicker, uploadAdminImage } from "../ui/Form";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, fmtDate, str, toDate, usePagedQuery } from "../lib/firestore";

/**
 * The public-site content collections (announcements, community moments,
 * upcoming events, sponsors, blogs, contact messages) are all "a list of
 * documents with a few fields, add and delete". One component renders them
 * from a config, so they look and behave the same and every delete confirms.
 *
 * Stored shapes are unchanged from the old panel (dates as ISO strings, docId
 * also written as a field by insertCollection) because the public site's
 * app/sections/* and the app's announcements screen read them as-is.
 */

export type Row = { id: string; data: DocumentData };

export type Field = {
  name: string;
  label: string;
  kind: "text" | "multiline" | "date" | "time" | "select" | "image";
  options?: string[];
  required?: boolean;
  /** Storage folder for kind "image" (the folders the panel always used). */
  folder?: string;
};

export type ContentConfig = {
  collection: string;
  /** Newest-first field; omit to page in document-id order (field may be absent). */
  orderField?: string;
  intro: string;
  noun: string; // "announcement"
  fields?: Field[]; // omit = no add/edit (Contact Us)
  editable?: boolean;
  columns: Column<Row>[];
  detail?: (r: Row) => [string, React.ReactNode][];
  deleteMessage: (r: Row) => string;
};

type Values = Record<string, string | Date | null>;

export default function ContentSection({ config }: { config: ContentConfig }) {
  const { confirm, notify } = useFeedback();
  const col = collection(db, config.collection);
  const paged = usePagedQuery(
    `content|${config.collection}`,
    () => (config.orderField ? query(col, orderBy(config.orderField, "desc")) : query(col)),
    (s): Row => ({ id: s.id, data: s.data() })
  );

  const [editing, setEditing] = useState<{ id?: string; values: Values } | null>(null);
  const [files, setFiles] = useState<Record<string, { file: File; preview: string }>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const blank = (): Values =>
    Object.fromEntries((config.fields ?? []).map((f) => [f.name, f.kind === "date" ? new Date() : f.kind === "select" ? f.options?.[0] ?? "" : f.kind === "time" ? null : ""]));
  const fromRow = (r: Row): Values =>
    Object.fromEntries((config.fields ?? []).map((f) => [f.name, f.kind === "date" || f.kind === "time" ? toDate(r.data[f.name]) : str(r.data[f.name])]));

  const open = (r?: Row) => {
    setEditing({ id: r?.id, values: r ? fromRow(r) : blank() });
    setFiles({});
    setErrors({});
  };

  const save = async () => {
    if (!editing || !config.fields) return;
    const e: Record<string, string> = {};
    for (const f of config.fields) {
      const val = editing.values[f.name];
      if (f.required && f.kind !== "image" && (val == null || (typeof val === "string" && !val.trim()))) e[f.name] = `${f.label} is required.`;
      if (f.required && f.kind === "image" && !files[f.name] && !val) e[f.name] = "Choose an image.";
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const data: Record<string, string> = {};
      for (const f of config.fields) {
        const val = editing.values[f.name];
        if (f.kind === "image") data[f.name] = files[f.name] ? await uploadAdminImage(f.folder ?? "images", files[f.name].file) : str(val);
        else if (val instanceof Date) data[f.name] = val.toISOString();
        else data[f.name] = typeof val === "string" ? val.trim() : "";
      }
      if (editing.id) await updateDoc(doc(db, config.collection, editing.id), data);
      else {
        const res = await insertCollection(config.collection, data);
        if (!res.success) throw new Error(res.error);
      }
      notify("success", editing.id ? `${cap(config.noun)} updated.` : `${cap(config.noun)} added.`);
      setEditing(null);
      paged.reload();
    } catch (err) {
      notify("error", describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r: Row) => {
    const ok = await confirm({ title: `Delete ${config.noun}?`, message: config.deleteMessage(r), confirmLabel: "Delete", danger: true });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, config.collection, r.id));
      paged.update((rs) => rs.filter((x) => x.id !== r.id));
      notify("success", `${cap(config.noun)} deleted.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const set = (name: string, value: string | Date | null) =>
    setEditing((ed) => (ed ? { ...ed, values: { ...ed.values, [name]: value } } : ed));

  return (
    <Section
      intro={config.intro}
      actions={
        <>
          <RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />
          {config.fields && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => open()}>
              Add {config.noun}
            </Button>
          )}
        </>
      }
    >
      <DataList
        rows={paged.rows}
        columns={config.columns}
        rowKey={(r) => r.id}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        emptyTitle={`No ${config.noun}s yet`}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={`${paged.rows.length} loaded`}
        detail={config.detail ? (r) => <Facts items={config.detail!(r)} /> : undefined}
        actions={(r) => (
          <>
            {config.editable && (
              <IconButton size="small" aria-label={`Edit ${config.noun}`} onClick={() => open(r)}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            )}
            <IconButton size="small" aria-label={`Delete ${config.noun}`} onClick={() => remove(r)} sx={{ color: v.dangerInk }}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </>
        )}
      />

      {config.fields && (
        <FormDialog
          open={Boolean(editing)}
          title={editing?.id ? `Edit ${config.noun}` : `Add ${config.noun}`}
          submitLabel={editing?.id ? "Save changes" : `Add ${config.noun}`}
          busy={busy}
          onClose={() => setEditing(null)}
          onSubmit={save}
        >
          {editing &&
            config.fields.map((f) => {
              const val = editing.values[f.name];
              const err = errors[f.name];
              if (f.kind === "image")
                return (
                  <Box key={f.name}>
                    <ImagePicker
                      label={f.label}
                      preview={files[f.name]?.preview ?? (str(val) || null)}
                      onPick={(file, preview) => setFiles((fs) => ({ ...fs, [f.name]: { file, preview } }))}
                    />
                    {err && <FormHelperText error>{err}</FormHelperText>}
                  </Box>
                );
              if (f.kind === "date")
                return (
                  <DatePicker
                    key={f.name}
                    label={f.label}
                    value={val instanceof Date ? val : null}
                    onChange={(d) => set(f.name, d)}
                    slotProps={{ textField: { fullWidth: true, error: Boolean(err), helperText: err } }}
                  />
                );
              if (f.kind === "time")
                return (
                  <TimePicker
                    key={f.name}
                    label={f.label}
                    value={val instanceof Date ? val : null}
                    onChange={(d) => set(f.name, d)}
                    slotProps={{ textField: { fullWidth: true, error: Boolean(err), helperText: err } }}
                  />
                );
              if (f.kind === "select")
                return (
                  <FormControl key={f.name} error={Boolean(err)}>
                    <InputLabel id={`f-${f.name}`}>{f.label}</InputLabel>
                    <Select labelId={`f-${f.name}`} label={f.label} value={str(val)} onChange={(e) => set(f.name, e.target.value)}>
                      {f.options?.map((o) => (
                        <MenuItem key={o} value={o}>
                          {o}
                        </MenuItem>
                      ))}
                    </Select>
                    {err && <FormHelperText>{err}</FormHelperText>}
                  </FormControl>
                );
              return (
                <TextField
                  key={f.name}
                  label={f.label}
                  value={str(val)}
                  onChange={(e) => set(f.name, e.target.value)}
                  multiline={f.kind === "multiline"}
                  minRows={f.kind === "multiline" ? 4 : undefined}
                  error={Boolean(err)}
                  helperText={err}
                />
              );
            })}
        </FormDialog>
      )}
    </Section>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- shared cell renderers ----

export function TitleCell({ title, sub, image }: { title: string; sub?: string; image?: string }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      {image !== undefined && (
        <Avatar variant="rounded" src={image || undefined} alt="" sx={{ width: 40, height: 40, bgcolor: v.raised2, color: v.muted }}>
          {title.slice(0, 1)}
        </Avatar>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography fontWeight={600} fontSize={14} noWrap title={title}>
          {title || "(untitled)"}
        </Typography>
        {sub && (
          <Typography fontSize={13} sx={{ color: v.muted }} noWrap title={sub}>
            {sub}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export function Clamp({ text, lines = 2 }: { text: string; lines?: number }) {
  return (
    <Typography
      fontSize={13}
      sx={{ color: v.muted, display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}
    >
      {text || "—"}
    </Typography>
  );
}

export const dateCol = (field: string, header = "Date", withTime = false): Column<Row> => ({
  key: field,
  header,
  nowrap: true,
  render: (r) => fmtDate(r.data[field], withTime),
});
