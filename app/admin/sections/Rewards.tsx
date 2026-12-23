"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { addDoc, collection, doc, orderBy, query, runTransaction, Timestamp, where, type DocumentReference, type Transaction } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, Note, RefreshButton, SearchField, Section, StatusChip, type Tone } from "../ui/Page";
import { FormDialog } from "../ui/Form";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, fmtDate, shortId, str, usePagedQuery } from "../lib/firestore";
import { findUserByIdOrEmail, type FoundUser } from "../lib/users";

/**
 * `Rewards`: what the app's Approvals screen and Claims screen list.
 *
 * Read by RewardsProvider.fetchRewards (lib/providers/rewards_provider.dart:17-48:
 * `where userId == uid`, `orderBy createdAt desc`, then split by status
 * 'pending' / 'approved') and by ClaimsScreen (lib/views/payments/claim_screen.dart:86-97,
 * same query plus a status filter including 'rejected'). Each document:
 *   userId       string  the user's uid
 *   title        string  (approvals_screen.dart:194, claim_screen.dart:160)
 *   description  string  (:196, :161)
 *   webAppUrl    string  absolute URL the Claim button opens
 *   status       'pending' | 'approved' | 'rejected'
 *   createdAt    Timestamp, REQUIRED: approvals_screen.dart:197 casts it
 *                `as Timestamp` with no fallback, so a reward without one
 *                breaks the user's Approvals screen.
 *   adminNotes   string, optional, shown under the reward (:202, :165)
 * iconAsset / backgroundAsset (:198-201) are paths to images bundled in the
 * app; the defaults are used, so the panel leaves them out.
 *
 * Claiming (rewards_provider.dart:51-81) only sets status 'approved' and
 * claimedAt, then opens webAppUrl. It credits no points and moves no money:
 * a reward is a link to something given elsewhere (a gift card, a voucher, a
 * form). Claim refuses a link Dart's Uri doesn't see an absolute path in
 * (:57-60), so a bare "https://host" fails; the panel stores the normalised
 * URL, which always has one ("https://host/").
 */
type Status = "pending" | "approved" | "rejected";
const LABEL: Record<Status, string> = { pending: "Waiting for user", approved: "Claimed", rejected: "Rejected" };
const TONE: Record<Status, Tone> = { pending: "warning", approved: "success", rejected: "danger" };

type Reward = {
  id: string;
  userId: string;
  title: string;
  description: string;
  webAppUrl: string;
  status: Status;
  adminNotes: string;
  createdAt: unknown;
  claimedAt: unknown;
};

const readStatus = (raw: unknown): Status => {
  const s = str(raw).toLowerCase();
  return s === "approved" || s === "rejected" ? s : "pending";
};

/** An http(s) URL the app's claim check accepts, normalised; null if not. */
export function rewardUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.href;
  } catch {
    return null;
  }
}

type Filter = "all" | Status;
type FormState = { user: FoundUser | null; title: string; description: string; url: string; note: string };
const EMPTY: FormState = { user: null, title: "", description: "", url: "", note: "" };

export default function Rewards() {
  const { confirm, notify } = useFeedback();
  const [filter, setFilter] = useState<Filter>("all");
  const col = collection(db, "Rewards");
  const paged = usePagedQuery(
    `rewards|${filter}`,
    // Status filter: equality only, sorted on the client (no composite index).
    () => (filter === "all" ? query(col, orderBy("createdAt", "desc")) : query(col, where("status", "==", filter))),
    (s): Reward => {
      const d = s.data();
      return {
        id: s.id,
        userId: str(d.userId),
        title: str(d.title),
        description: str(d.description),
        webAppUrl: str(d.webAppUrl),
        status: readStatus(d.status),
        adminNotes: str(d.adminNotes),
        createdAt: d.createdAt,
        claimedAt: d.claimedAt,
      };
    }
  );
  const ms = (x: unknown) => {
    const o = x as { toMillis?: () => number; seconds?: number } | null;
    return o?.toMillis?.() ?? (o?.seconds ?? 0) * 1000;
  };
  const sorted = filter === "all" ? paged.rows : [...paged.rows].sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
  const [term, setTerm] = useState("");
  const t = term.trim().toLowerCase();
  const rows = t ? sorted.filter((r) => [r.title, r.description, r.userId].some((x) => x.toLowerCase().includes(t))) : sorted;

  // ---- create ----
  const [form, setForm] = useState<FormState | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [busy, setBusy] = useState(false);
  const [lookup, setLookup] = useState("");
  const [lookupState, setLookupState] = useState<"" | "busy" | "none">("");

  const openAdd = () => {
    setForm({ ...EMPTY });
    setErrors({});
    setLookup("");
    setLookupState("");
  };

  const findUser = async () => {
    if (!lookup.trim() || !form) return;
    setLookupState("busy");
    try {
      const hit = await findUserByIdOrEmail(lookup);
      setForm((f) => (f ? { ...f, user: hit } : f));
      setLookupState(hit ? "" : "none");
    } catch (e) {
      setLookupState("");
      notify("error", describeError(e));
    }
  };

  const save = async () => {
    if (!form) return;
    const e: typeof errors = {};
    if (!form.user) e.user = "Find the user this reward is for.";
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.description.trim()) e.description = "Say what the reward is and how to use it.";
    const url = rewardUrl(form.url);
    if (!url) e.url = "A full web address starting with https:// (the app opens it when the user taps Claim).";
    setErrors(e);
    if (Object.keys(e).length || !form.user || !url) return;
    const u = form.user;
    const ok = await confirm({
      title: "Send this reward?",
      message: `“${form.title.trim()}” appears at once in the Approvals screen of ${u.email || u.fullName || u.id}, with a Claim button that opens:\n${url}\n\nIt credits no points and sends no money; whatever the link gives is the reward.`,
      confirmLabel: "Send reward",
    });
    if (!ok) return;
    setBusy(true);
    try {
      await addDoc(col, {
        userId: u.id,
        title: form.title.trim(),
        description: form.description.trim(),
        webAppUrl: url,
        status: "pending",
        createdAt: Timestamp.now(),
        ...(form.note.trim() ? { adminNotes: form.note.trim() } : {}),
      });
      notify("success", "Reward sent. The user can claim it from Approvals.");
      setForm(null);
      paged.reload();
    } catch (err) {
      notify("error", describeError(err));
    } finally {
      setBusy(false);
    }
  };

  // ---- reject / delete (only while the user hasn't claimed it) ----
  const [menu, setMenu] = useState<{ el: HTMLElement; row: Reward } | null>(null);
  const [rejecting, setRejecting] = useState<Reward | null>(null);
  const [reason, setReason] = useState("");

  /** Applies a change only if the reward is still pending: the user may have claimed it since this page loaded. */
  const whilePending = (r: Reward, apply: (tx: Transaction, ref: DocumentReference) => void) =>
    runTransaction(db, async (tx) => {
      const ref = doc(db, "Rewards", r.id);
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error("This reward no longer exists.");
      const now = readStatus(snap.data()?.status);
      if (now !== "pending") throw new Error(now === "approved" ? "The user has already claimed this reward." : "This reward was already rejected.");
      apply(tx, ref);
    });

  const reject = async () => {
    const r = rejecting;
    if (!r || !reason.trim()) return;
    setBusy(true);
    try {
      await whilePending(r, (tx, ref) => tx.update(ref, { status: "rejected", adminNotes: reason.trim() }));
      paged.update((rs) =>
        rs.flatMap((x) => (x.id !== r.id ? [x] : filter === "pending" ? [] : [{ ...x, status: "rejected" as const, adminNotes: reason.trim() }]))
      );
      notify("success", "Reward withdrawn. The user sees it as rejected with your note.");
      setRejecting(null);
    } catch (e) {
      notify("error", describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r: Reward) => {
    const ok = await confirm({
      title: "Delete this reward?",
      message: `Delete “${r.title || "this reward"}”? It disappears from the user's Approvals screen without a trace. To tell them why, use Withdraw instead. This cannot be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await whilePending(r, (tx, ref) => tx.delete(ref));
      paged.update((rs) => rs.filter((x) => x.id !== r.id));
      notify("success", "Reward deleted.");
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const columns: Column<Reward>[] = [
    {
      key: "title",
      header: "Reward",
      primary: true,
      maxWidth: 340,
      render: (r) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} fontSize={14} noWrap title={r.title}>
            {r.title || "(no title)"}
          </Typography>
          <Typography fontSize={13} sx={{ color: v.muted }} noWrap title={r.description}>
            {r.description || "—"}
          </Typography>
        </Box>
      ),
    },
    { key: "status", header: "Status", nowrap: true, render: (r) => <StatusChip label={LABEL[r.status]} tone={TONE[r.status]} /> },
    { key: "user", header: "User ID", nowrap: true, render: (r) => <Mono value={shortId(r.userId)} full={r.userId} /> },
    { key: "created", header: "Sent", nowrap: true, render: (r) => fmtDate(r.createdAt, true) },
    { key: "claimed", header: "Claimed", nowrap: true, render: (r) => (r.claimedAt ? fmtDate(r.claimedAt, true) : <Muted>—</Muted>) },
  ];

  return (
    <Section
      intro="Rewards waiting in users' Approvals screen. The user taps Claim, which marks it claimed and opens your link."
      actions={
        <>
          <RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
            New reward
          </Button>
        </>
      }
      notes={
        <Note title="A reward is a link, not points">
          Claiming credits nothing in the app; it opens the link you give (a voucher, a gift card page, a form). If the reward is points, credit
          them from Users → Adjust points. Adding a Top Earner entry tells the user to claim from Approvals, so send them a reward here as well.
        </Note>
      }
      toolbar={
        <>
          <SearchField value={term} onChange={setTerm} placeholder="Search loaded rewards" label="Search rewards" />
          <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, f: Filter | null) => f && setFilter(f)} aria-label="Status">
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="pending">Waiting</ToggleButton>
            <ToggleButton value="approved">Claimed</ToggleButton>
            <ToggleButton value="rejected">Rejected</ToggleButton>
          </ToggleButtonGroup>
        </>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        emptyTitle={t ? "No loaded reward matches" : filter === "all" ? "No rewards yet" : `No ${LABEL[filter as Status].toLowerCase()} rewards`}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={t ? `${rows.length} of ${paged.rows.length} loaded rewards match` : `${rows.length} loaded`}
        actions={(r) => (
          <IconButton size="small" aria-label={`Actions for ${r.title}`} onClick={(e) => setMenu({ el: e.currentTarget, row: r })}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
        detail={(r) => (
          <Facts
            items={[
              ["Description", r.description || "—"],
              ["Claim link", r.webAppUrl || "—"],
              ["Note to user", r.adminNotes || "—"],
              ["User ID", <Mono key="u" value={r.userId || "—"} />],
              ["Reward ID", <Mono key="r" value={r.id} />],
            ]}
          />
        )}
      />

      <Menu anchorEl={menu?.el} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {menu && [
          <MenuItem key="w" disabled={menu.row.status !== "pending"} onClick={() => (setReason(""), setRejecting(menu.row), setMenu(null))}>
            Withdraw with a note…
          </MenuItem>,
          <MenuItem key="d" disabled={menu.row.status !== "pending"} sx={{ color: v.dangerInk }} onClick={() => (remove(menu.row), setMenu(null))}>
            Delete…
          </MenuItem>,
        ]}
      </Menu>

      <Dialog open={Boolean(rejecting)} onClose={busy ? undefined : () => setRejecting(null)} fullWidth maxWidth="xs">
        <DialogTitle>Withdraw reward</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: v.muted, mb: 2 }}>
            Sets “{rejecting?.title}” to rejected. It leaves the user&apos;s Approvals screen and shows as Rejected, with your note, in Claims &amp;
            Payouts.
          </Typography>
          <TextField autoFocus fullWidth label="Note shown to the user (required)" value={reason} onChange={(e) => setReason(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRejecting(null)} disabled={busy} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" color="error" disabled={busy || !reason.trim()} onClick={reject} data-testid="dialog-submit">
            Withdraw
          </Button>
        </DialogActions>
      </Dialog>

      <FormDialog open={Boolean(form)} title="New reward" submitLabel="Send reward" busy={busy} onClose={() => setForm(null)} onSubmit={save}>
        {form && (
          <>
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
              <FormHelperText error={lookupState === "none" || Boolean(errors.user)}>
                {lookupState === "none"
                  ? "No user with that exact ID or email."
                  : errors.user || (form.user ? `For ${form.user.fullName || form.user.email || "user"} (${form.user.id})` : "Looks up one user; no list is downloaded.")}
              </FormHelperText>
            </Box>
            <TextField label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={Boolean(errors.title)} helperText={errors.title} />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              error={Boolean(errors.description)}
              helperText={errors.description || "Shown on the reward card."}
            />
            <TextField
              label="Claim link"
              placeholder="https://"
              inputMode="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              error={Boolean(errors.url)}
              helperText={errors.url || "Opened when the user taps Claim."}
            />
            <TextField label="Note to user (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} helperText="Shown under the reward." />
          </>
        )}
      </FormDialog>
    </Section>
  );
}
