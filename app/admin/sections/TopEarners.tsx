"use client";

import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, updateDoc, where } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { insertCollection } from "@/app/firebase/insertCollection";
import DataList, { type Column } from "../ui/DataList";
import { Muted, Note, RefreshButton, SearchField, Section, StatusChip, Mono } from "../ui/Page";
import { FormDialog, ImagePicker, uploadAdminImage } from "../ui/Form";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, fmtDate, num, shortId, str, toDate, usePagedQuery } from "../lib/firestore";
import { TOP_EARNER_CATEGORIES, topEarnerKey, topEarnerLabel, type TopEarnerKey } from "../lib/appConstants";

/**
 * Top Earners (`Winners`). Shape per the app's Winner model
 * (lib/models/winner.dart:24-34): date (string), description, fullName,
 * imageUrl, packageName, points (int or numeric string), rewardStatus, uid.
 * `packageName` is the tab key, see TOP_EARNER_CATEGORIES.
 */
type Winner = {
  id: string;
  uid: string;
  fullName: string;
  packageRaw: string;
  category: TopEarnerKey | null;
  points: number;
  description: string;
  imageUrl: string;
  date: unknown;
  paid: boolean;
};

type Filter = "all" | TopEarnerKey;

type FormState = {
  id?: string;
  uid: string;
  fullName: string;
  category: TopEarnerKey | "";
  points: string;
  date: Date | null;
  description: string;
  imageUrl: string;
  paid: boolean;
};

const EMPTY: FormState = { uid: "", fullName: "", category: "", points: "", date: new Date(), description: "", imageUrl: "", paid: false };

export default function TopEarners() {
  const { confirm, notify } = useFeedback();
  const [filter, setFilter] = useState<Filter>("all");
  const col = collection(db, "Winners");
  const paged = usePagedQuery(
    `winners|${filter}`,
    // "All" is newest first by the ISO date string; a tab is an equality
    // filter, the same query the app runs, sorted on the client.
    () => (filter === "all" ? query(col, orderBy("date", "desc")) : query(col, where("packageName", "==", filter))),
    (s): Winner => {
      const d = s.data();
      return {
        id: s.id,
        uid: str(d.uid),
        fullName: str(d.fullName),
        packageRaw: str(d.packageName),
        category: topEarnerKey(d.packageName),
        points: num(d.points),
        description: str(d.description),
        imageUrl: str(d.imageUrl),
        date: d.date,
        paid: str(d.rewardStatus).toLowerCase() === "paid",
      };
    }
  );
  const sorted = filter === "all" ? paged.rows : [...paged.rows].sort((a, b) => str(b.date).localeCompare(str(a.date)));
  // Searches the loaded entries only (name, user ID, description), on every
  // keystroke, with no Firestore reads.
  const [term, setTerm] = useState("");
  const t = term.trim().toLowerCase();
  const rows = t ? sorted.filter((w) => [w.fullName, w.uid, w.description].some((x) => x.toLowerCase().includes(t))) : sorted;

  const [form, setForm] = useState<FormState | null>(null);
  const [file, setFile] = useState<{ file: File; preview: string } | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [busy, setBusy] = useState(false);
  const [lookup, setLookup] = useState("");
  const [lookupState, setLookupState] = useState<"" | "busy" | "none">("");

  const openAdd = () => {
    setForm({ ...EMPTY, date: new Date() });
    setFile(null);
    setErrors({});
    setLookup("");
    setLookupState("");
  };
  const openEdit = (w: Winner) => {
    setForm({
      id: w.id,
      uid: w.uid,
      fullName: w.fullName,
      category: w.category ?? "",
      points: String(w.points || ""),
      date: toDate(w.date),
      description: w.description,
      imageUrl: w.imageUrl,
      paid: w.paid,
    });
    setFile(null);
    setErrors({});
  };

  // Finds one user by exact ID or email: one or two reads, not the whole collection.
  const findUser = async () => {
    const q = lookup.trim();
    if (!q || !form) return;
    setLookupState("busy");
    try {
      let hit: { id: string; fullName: string } | null = null;
      if (!q.includes("/")) {
        const s = await getDoc(doc(db, "users", q));
        if (s.exists()) hit = { id: s.id, fullName: str(s.data().fullName) };
      }
      if (!hit) {
        const s = await getDocs(query(collection(db, "users"), where("email", "==", q), limit(1)));
        if (!s.empty) hit = { id: s.docs[0].id, fullName: str(s.docs[0].data().fullName) };
      }
      if (hit) {
        setForm((f) => (f ? { ...f, uid: hit!.id, fullName: f.fullName || hit!.fullName } : f));
        setLookupState("");
      } else setLookupState("none");
    } catch (e) {
      setLookupState("");
      notify("error", describeError(e));
    }
  };

  const save = async () => {
    if (!form) return;
    const e: typeof errors = {};
    if (!form.uid.trim()) e.uid = "Pick the user this entry is for.";
    if (!form.fullName.trim()) e.fullName = "Name is required.";
    if (!form.category) e.category = "Choose the tab this entry appears under.";
    if (!/^\d+$/.test(form.points.trim()) || Number(form.points) <= 0) e.points = "Whole number of points, above 0.";
    if (!form.date) e.date = "Date is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      const imageUrl = file ? await uploadAdminImage("event-images", file.file) : form.imageUrl;
      const data = {
        uid: form.uid.trim(),
        fullName: form.fullName.trim(),
        packageName: form.category, // the tab key the app filters on
        // Kept as a numeric string like every existing entry; the app parses
        // both (winner.dart:43-56).
        points: String(Number(form.points)),
        date: form.date!.toISOString(),
        description: form.description.trim(),
        imageUrl,
        rewardStatus: form.paid ? "Paid" : "Un-Paid",
      };
      if (form.id) {
        await updateDoc(doc(db, "Winners", form.id), data);
        notify("success", "Entry updated.");
      } else {
        const res = await insertCollection("Winners", data);
        if (!res.success) throw new Error(res.error);
        notify("success", "Entry added. No points were credited.");
      }
      setForm(null);
      paged.reload();
    } catch (err) {
      notify("error", describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const togglePaid = async (w: Winner) => {
    const next = !w.paid;
    const ok = await confirm({
      title: next ? "Mark as paid?" : "Mark as unpaid?",
      message: next
        ? `Mark ${w.fullName || "this entry"}'s reward as paid? This only changes the label shown to users; it doesn't send money or credit points.`
        : `Mark ${w.fullName || "this entry"}'s reward as unpaid? This only changes the label.`,
      confirmLabel: next ? "Mark paid" : "Mark unpaid",
    });
    if (!ok) return;
    try {
      await updateDoc(doc(db, "Winners", w.id), { rewardStatus: next ? "Paid" : "Un-Paid" });
      paged.update((rs) => rs.map((r) => (r.id === w.id ? { ...r, paid: next } : r)));
      notify("success", next ? "Marked paid." : "Marked unpaid.");
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const remove = async (w: Winner) => {
    // Removes the entry from the app's Top Earners screen immediately.
    const ok = await confirm({
      title: "Delete entry?",
      message: `Delete the top earner entry for ${w.fullName || "this user"}? It disappears from the app's Top Earners screen at once. This cannot be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "Winners", w.id));
      paged.update((rs) => rs.filter((r) => r.id !== w.id));
      notify("success", "Entry deleted.");
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const columns: Column<Winner>[] = [
    {
      key: "who",
      header: "Earner",
      primary: true,
      maxWidth: 280,
      render: (w) => (
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Avatar src={w.imageUrl || undefined} alt="" sx={{ width: 36, height: 36, bgcolor: v.raised2, color: v.muted }}>
            {w.fullName.slice(0, 1)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography fontWeight={600} fontSize={14} noWrap>
              {w.fullName || "—"}
            </Typography>
            <Mono value={shortId(w.uid)} full={w.uid} />
          </Box>
        </Stack>
      ),
    },
    {
      key: "cat",
      header: "Tab",
      nowrap: true,
      render: (w) =>
        w.category ? (
          topEarnerLabel(w.category)
        ) : (
          <Tooltip title={`Stored as “${w.packageRaw}”, which matches no tab in the app. Edit to fix.`}>
            <span>
              <StatusChip label="Only under All" tone="warning" />
            </span>
          </Tooltip>
        ),
    },
    { key: "pts", header: "Points", align: "right", nowrap: true, render: (w) => w.points.toLocaleString() },
    {
      key: "paid",
      header: "Reward",
      nowrap: true,
      render: (w) => (
        <FormControlLabel
          sx={{ m: 0 }}
          control={<Switch size="small" checked={w.paid} onChange={() => togglePaid(w)} inputProps={{ "aria-label": "Paid" }} />}
          label={<Typography fontSize={13}>{w.paid ? "Paid" : "Unpaid"}</Typography>}
        />
      ),
    },
    { key: "desc", header: "Description", maxWidth: 260, render: (w) => <Typography fontSize={13} noWrap title={w.description}>{w.description || "—"}</Typography> },
    { key: "date", header: "Date", nowrap: true, render: (w) => fmtDate(w.date) },
  ];

  return (
    <Section
      intro="Entries shown on the app's Top Earners screen. Each one appears under “All” and under the tab its package matches."
      actions={
        <>
          <RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
            Add entry
          </Button>
        </>
      }
      notes={
        <Note severity="warning" title="Adding an entry does not give the user anything">
          It credits no points. The app then notifies the user “Claim it now from Approvals”, but Approvals reads a <code>Rewards</code> collection
          this panel can't write, so there is nothing to claim. Credit points from Users → Adjust points if the reward is real.
        </Note>
      }
      toolbar={
        <>
        <SearchField value={term} onChange={setTerm} placeholder="Search loaded entries" label="Search top earners" />
        <FormControl sx={{ minWidth: 220 }}>
          <InputLabel id="te-tab">Tab</InputLabel>
          <Select labelId="te-tab" label="Tab" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            <MenuItem value="all">All Top Earners</MenuItem>
            {TOP_EARNER_CATEGORIES.map((c) => (
              <MenuItem key={c.key} value={c.key}>
                {c.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        </>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(w) => w.id}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        emptyTitle={t ? "No loaded entry matches" : filter === "all" ? "No top earners yet" : `Nothing under ${topEarnerLabel(filter)}`}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={t ? `${rows.length} of ${paged.rows.length} loaded entries match` : `${rows.length} loaded`}
        actions={(w) => (
          <>
            <IconButton size="small" aria-label={`Edit ${w.fullName}`} onClick={() => openEdit(w)}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" aria-label={`Delete ${w.fullName}`} onClick={() => remove(w)} sx={{ color: v.dangerInk }}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </>
        )}
      />

      <FormDialog
        open={Boolean(form)}
        title={form?.id ? "Edit top earner" : "Add top earner"}
        submitLabel={form?.id ? "Save changes" : "Add entry"}
        busy={busy}
        onClose={() => setForm(null)}
        onSubmit={save}
      >
        {form && (
          <>
            {!form.id && (
              <Box>
                <Stack direction="row" spacing={1}>
                  <TextField
                    label="Find user by ID or email"
                    value={lookup}
                    onChange={(e) => (setLookup(e.target.value), setLookupState(""))}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), findUser())}
                    fullWidth
                  />
                  <Button variant="outlined" onClick={findUser} disabled={!lookup.trim() || lookupState === "busy"}>
                    Find
                  </Button>
                </Stack>
                <FormHelperText error={lookupState === "none" || Boolean(errors.uid)}>
                  {lookupState === "none"
                    ? "No user with that exact ID or email."
                    : errors.uid || (form.uid ? `Selected user ${form.uid}` : "Looks up one user; no list is downloaded.")}
                </FormHelperText>
              </Box>
            )}
            <TextField
              label="Name shown in the app"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              error={Boolean(errors.fullName)}
              helperText={errors.fullName}
            />
            <FormControl error={Boolean(errors.category)}>
              <InputLabel id="te-cat">Package tab</InputLabel>
              <Select
                labelId="te-cat"
                label="Package tab"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as TopEarnerKey })}
              >
                {TOP_EARNER_CATEGORIES.map((c) => (
                  <MenuItem key={c.key} value={c.key}>
                    {c.label}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.category || "The app's Top Earners tab this entry appears under."}</FormHelperText>
            </FormControl>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Points"
                inputMode="numeric"
                value={form.points}
                onChange={(e) => setForm({ ...form, points: e.target.value })}
                error={Boolean(errors.points)}
                helperText={errors.points || "Shown only; not credited."}
                fullWidth
              />
              <DatePicker
                label="Date"
                value={form.date}
                onChange={(d) => setForm({ ...form, date: d })}
                slotProps={{ textField: { fullWidth: true, error: Boolean(errors.date), helperText: errors.date } }}
              />
            </Stack>
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              error={Boolean(errors.description)}
              helperText={errors.description}
            />
            <ImagePicker preview={file?.preview ?? (form.imageUrl || null)} onPick={(f, preview) => setFile({ file: f, preview })} label="Photo (optional)" />
            {form.id && (
              <FormControlLabel
                control={<Switch checked={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.checked })} />}
                label={form.paid ? "Reward paid" : "Reward unpaid"}
              />
            )}
            {!form.id && <Muted>Adding an entry credits no points. The user gets a “reward unlocked” notification from the app.</Muted>}
          </>
        )}
      </FormDialog>
    </Section>
  );
}
