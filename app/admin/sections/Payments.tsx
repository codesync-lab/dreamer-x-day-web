"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { collection, deleteDoc, doc, orderBy, query, updateDoc, where, type QueryConstraint } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";
import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABEL,
  readPaymentStatus,
  type PaymentStatus,
} from "@/app/helpers/paymentStatus";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, RefreshButton, Section, StatusChip, type Tone } from "../ui/Page";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, fmtDate, SEARCH_DEBOUNCE_MS, shortId, str, usePagedQuery } from "../lib/firestore";

const UID_SHAPE = /^[A-Za-z0-9]{20,}$/;

/**
 * IAP Payments. Shape per the app's writers (lib/providers/firebase_provider.dart:1023-1030,
 * :1120-1130, :2672-2680): uId, packageId (newer receipts), packageName, amount
 * (number), status, startDate/endDate (ISO strings), source 'iap', pointsAdded.
 * Statuses go through app/helpers/paymentStatus.ts in both directions.
 */
type PaymentRow = {
  id: string;
  uId: string;
  packageName: string;
  amount: string;
  method: string;
  imageUrl: string;
  source: string;
  pointsAdded: number | null;
  status: PaymentStatus;
  startDate: unknown;
};

const TONE: Record<PaymentStatus, Tone> = {
  approved: "success",
  rejected: "danger",
  pending: "warning",
  expired: "neutral",
  unknown: "neutral",
};

type StatusFilter = "all" | keyof typeof PAYMENT_STATUS;

export default function Payments() {
  const { confirm, notify } = useFeedback();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [uidInput, setUidInput] = useState("");
  const [uid, setUid] = useState("");

  // Unfiltered: newest first by startDate (ISO strings sort chronologically).
  // Filtered: equality only, no orderBy (that combination needs a composite
  // index), and the loaded page is sorted on the client.
  const filtered = status !== "all" || Boolean(uid);
  const paged = usePagedQuery(
    `payments|${status}|${uid}`,
    () => {
      const c: QueryConstraint[] = [];
      if (status !== "all") c.push(where("status", "==", PAYMENT_STATUS[status]));
      if (uid) c.push(where("uId", "==", uid));
      if (!filtered) c.push(orderBy("startDate", "desc"));
      return query(collection(db, "Payments"), ...c);
    },
    (s) => {
      const d = s.data();
      return {
        // The snapshot id, never a field: app receipts are created with .add()
        // and carry no docId field.
        id: s.id,
        uId: str(d.uId),
        packageName: storeSafePackageName(d.packageName),
        amount: str(d.amount),
        method: str(d.paymentMethod),
        imageUrl: str(d.imageUrl),
        source: str(d.source),
        // A number on IAP unlocks (firebase_provider.dart:1257) but the boolean
        // false on old receipt uploads (:2068, "not claimed yet"), which
        // Number() would have shown as 0 points credited.
        pointsAdded: typeof d.pointsAdded === "number" ? d.pointsAdded : null,
        status: readPaymentStatus(d.status),
        startDate: d.startDate,
      } satisfies PaymentRow;
    }
  );
  // User filter, as you type. A partial ID filters the loaded payments
  // (anywhere in the ID, no reads). A complete user ID (20+ letters/digits)
  // becomes an exact Firestore filter SEARCH_DEBOUNCE_MS after typing stops
  // (Enter: at once), finding that user's payments beyond the loaded pages.
  // Firestore has no substring match, so a partial ID never queries.
  const typed = uidInput.trim();
  const fullId = UID_SHAPE.test(typed);
  useEffect(() => {
    if (!fullId) {
      setUid(""); // back to the cached unfiltered pages, no read
      return;
    }
    const h = setTimeout(() => setUid(typed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [typed, fullId]);

  const sorted = filtered ? [...paged.rows].sort((a, b) => str(b.startDate).localeCompare(str(a.startDate))) : paged.rows;
  const localFilter = typed && !uid;
  const rows = localFilter ? sorted.filter((p) => p.uId.toLowerCase().includes(typed.toLowerCase())) : sorted;

  const [menu, setMenu] = useState<{ el: HTMLElement; row: PaymentRow } | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);

  const setPaymentStatus = async (p: PaymentRow, next: "approved" | "rejected") => {
    const what = `${p.packageName || "this package"} payment (${p.amount || "no amount"})`;
    // Approve can hand out points: the app's earn screen reads 'approved'
    // and, for a receipt in the current refresh cycle, unlocks the package
    // and credits its remaining points. Reject is only a status change.
    const ok = await confirm({
      title: next === "approved" ? "Approve payment?" : "Reject payment?",
      message:
        next === "approved"
          ? `Approve this ${what}? If it is in the user's current refresh cycle, the app will unlock the package and credit its remaining points.`
          : `Reject this ${what}? This only changes the status. It does not refund the user, take back points already credited, or re-lock a package the app has already unlocked.`,
      confirmLabel: next === "approved" ? "Approve" : "Reject",
      danger: next === "rejected",
    });
    if (!ok) return;
    try {
      // Write the exact lowercase value the app reads, never the label.
      await updateDoc(doc(db, "Payments", p.id), { status: PAYMENT_STATUS[next] });
      paged.update((rs) =>
        rs.flatMap((r) => (r.id !== p.id ? [r] : status !== "all" && status !== next ? [] : [{ ...r, status: next }]))
      );
      notify("success", `Payment ${next === "approved" ? "approved" : "rejected"}.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const remove = async (p: PaymentRow) => {
    const ok = await confirm({
      title: "Delete payment record?",
      message: `Delete this ${p.packageName || ""} payment record? This cannot be undone, and it does not take back access or points already granted.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "Payments", p.id));
      paged.update((rs) => rs.filter((r) => r.id !== p.id));
      notify("success", "Payment record deleted.");
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const columns: Column<PaymentRow>[] = [
    {
      key: "pkg",
      header: "Package",
      primary: true,
      maxWidth: 240,
      render: (p) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} fontSize={14} noWrap>
            {p.packageName || "—"}
          </Typography>
          <Muted>{p.source === "iap" ? "In-app purchase" : p.method || "Receipt upload"}</Muted>
        </Box>
      ),
    },
    { key: "amount", header: "Amount", nowrap: true, align: "right", render: (p) => (p.amount ? `Rs ${Number(p.amount).toLocaleString()}` : "—") },
    { key: "status", header: "Status", nowrap: true, render: (p) => <StatusChip label={PAYMENT_STATUS_LABEL[p.status]} tone={TONE[p.status]} /> },
    { key: "user", header: "User ID", nowrap: true, render: (p) => <Mono value={shortId(p.uId)} full={p.uId} /> },
    {
      key: "receipt",
      header: "Receipt",
      nowrap: true,
      render: (p) =>
        p.imageUrl ? (
          <Button size="small" variant="text" onClick={() => setReceipt(p.imageUrl)} sx={{ minWidth: 0, p: 0 }}>
            View
          </Button>
        ) : (
          <Muted>None</Muted>
        ),
    },
    { key: "date", header: "Date", nowrap: true, render: (p) => fmtDate(p.startDate, true) },
  ];

  return (
    <Section
      intro="Package purchases recorded by the app, newest first. In-app purchases are written as approved by the app itself; older receipt uploads may still need a decision."
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      toolbar={
        <>
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel id="pay-status">Status</InputLabel>
            <Select labelId="pay-status" label="Status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
              <MenuItem value="all">All statuses</MenuItem>
              {(Object.keys(PAYMENT_STATUS) as (keyof typeof PAYMENT_STATUS)[]).map((s) => (
                <MenuItem key={s} value={s}>
                  {PAYMENT_STATUS_LABEL[s]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            value={uidInput}
            onChange={(e) => setUidInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fullId && setUid(typed)}
            placeholder="Filter by user ID"
            sx={{ flex: 1, minWidth: 0 }}
            inputProps={{ "aria-label": "User ID" }}
          />
          {(typed || status !== "all") && (
            <Button
              color="inherit"
              onClick={() => {
                setUid("");
                setUidInput("");
                setStatus("all");
              }}
            >
              Clear
            </Button>
          )}
        </>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(p) => p.id}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        emptyTitle={filtered || localFilter ? "No payments match these filters" : "No payments yet"}
        emptyHint={localFilter ? "A partial user ID only filters the payments loaded so far. Paste the full ID to search all of that user's payments." : undefined}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={
          localFilter
            ? `${rows.length} of ${paged.rows.length} loaded payments match (paste a full user ID to search all)`
            : `${rows.length} loaded${filtered ? " (filtered pages are sorted by date as they load)" : ""}`
        }
        actions={(p) => (
          <IconButton size="small" aria-label="Payment actions" onClick={(e) => setMenu({ el: e.currentTarget, row: p })}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
        detail={(p) => (
          <Facts
            items={[
              ["Payment ID", <Mono key="p" value={p.id} />],
              ["User ID", <Mono key="u" value={p.uId || "—"} />],
              ["Points credited", p.pointsAdded == null ? "Not recorded" : p.pointsAdded.toLocaleString()],
              ["Source", p.source || "—"],
            ]}
          />
        )}
      />

      <Menu anchorEl={menu?.el} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {menu && [
          <MenuItem key="a" disabled={menu.row.status === "approved"} onClick={() => (setPaymentStatus(menu.row, "approved"), setMenu(null))}>
            Approve…
          </MenuItem>,
          <MenuItem key="r" disabled={menu.row.status === "rejected"} onClick={() => (setPaymentStatus(menu.row, "rejected"), setMenu(null))}>
            Reject…
          </MenuItem>,
          <MenuItem key="d" sx={{ color: v.dangerInk }} onClick={() => (remove(menu.row), setMenu(null))}>
            Delete record…
          </MenuItem>,
        ]}
      </Menu>

      <Dialog open={Boolean(receipt)} onClose={() => setReceipt(null)} maxWidth="md" fullWidth>
        <DialogTitle>Receipt</DialogTitle>
        <DialogContent>
          {receipt && <Box component="img" src={receipt} alt="Payment receipt" sx={{ width: "100%", maxHeight: "70vh", objectFit: "contain" }} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceipt(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Section>
  );
}
