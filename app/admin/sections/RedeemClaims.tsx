"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { collection, orderBy, query, where } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import {
  rejectRedeemWithRefund,
  updateRedeemStatus,
  type RedeemRequest,
  type RedeemStatus,
} from "@/app/firebase/redeemRequests";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, RefreshButton, SearchField, Section, StatusChip, type Tone } from "../ui/Page";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { fmtDate, num, shortId, str, toDate, usePagedQuery } from "../lib/firestore";
import { POINTS_PER_PKR } from "../lib/appConstants";

/**
 * Payout claims. Written by the app's redeem flow
 * (lib/providers/firebase_provider.dart:1783-1797): uid, points, pkrAmount,
 * method, accountName, accountNumber, status 'pending', cnicVerified false,
 * createdAt server timestamp. The points leave the balance at that moment,
 * so Reject must refund them (done in one transaction in app/firebase/redeemRequests.ts).
 */
const TONE: Record<RedeemStatus, Tone> = { pending: "warning", approved: "info", paid: "success", rejected: "danger" };
const LABEL: Record<RedeemStatus, string> = { pending: "Pending", approved: "Approved", paid: "Paid", rejected: "Rejected" };

function readStatus(raw: unknown): RedeemStatus {
  const s = String(raw ?? "pending").toLowerCase();
  return s === "approved" || s === "rejected" || s === "paid" ? s : "pending";
}

type Filter = "all" | RedeemStatus;

const fmtPkr = (n: number) => `Rs ${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

export default function RedeemClaims() {
  const { confirm, notify } = useFeedback();
  const [filter, setFilter] = useState<Filter>("pending");
  const col = collection(db, "redeemRequests");
  const paged = usePagedQuery(
    `redeem|${filter}`,
    () => (filter === "all" ? query(col, orderBy("createdAt", "desc")) : query(col, where("status", "==", filter))),
    (s): RedeemRequest => {
      const d = s.data();
      const points = num(d.points);
      return {
        docId: s.id,
        uid: str(d.uid),
        points,
        pkrAmount: d.pkrAmount != null ? num(d.pkrAmount) : points / POINTS_PER_PKR,
        method: str(d.method),
        accountName: str(d.accountName),
        accountNumber: str(d.accountNumber),
        status: readStatus(d.status),
        cnicVerified: d.cnicVerified === true,
        note: str(d.note),
        createdAt: toDate(d.createdAt),
      };
    }
  );
  const sorted =
    filter === "all"
      ? paged.rows
      : [...paged.rows].sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
  // Searches the loaded claims only (anywhere in name, account number,
  // method or user ID), on every keystroke, with no Firestore reads.
  const [term, setTerm] = useState("");
  const t = term.trim().toLowerCase();
  const rows = t ? sorted.filter((r) => [r.accountName, r.accountNumber, r.method, r.uid].some((x) => x.toLowerCase().includes(t))) : sorted;

  const [menu, setMenu] = useState<{ el: HTMLElement; row: RedeemRequest } | null>(null);
  const [dialog, setDialog] = useState<{ kind: "paid" | "reject"; row: RedeemRequest } | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const settle = (id: string, status: RedeemStatus, note?: string) =>
    paged.update((rs) =>
      rs.flatMap((r) => (r.docId !== id ? [r] : filter !== "all" && filter !== status ? [] : [{ ...r, status, note: note ?? r.note }]))
    );

  const approve = async (r: RedeemRequest) => {
    const ok = await confirm({
      title: "Approve claim?",
      message: `Approve the ${fmtPkr(r.pkrAmount)} claim from ${r.accountName || "this user"}? This only marks it approved; send the money, then use “Mark paid”.`,
      confirmLabel: "Approve",
    });
    if (!ok) return;
    const res = await updateRedeemStatus(r.docId, "approved");
    if (res.success) {
      settle(r.docId, "approved");
      notify("success", "Claim approved.");
    } else notify("error", res.error || "Approve failed.");
  };

  const submitDialog = async () => {
    if (!dialog) return;
    const r = dialog.row;
    if (dialog.kind === "reject" && !text.trim()) return;
    setBusy(true);
    const res =
      dialog.kind === "paid"
        ? await updateRedeemStatus(r.docId, "paid", text.trim() || r.note || "Paid")
        : await rejectRedeemWithRefund(r, text.trim());
    setBusy(false);
    if (res.success) {
      settle(r.docId, dialog.kind === "paid" ? "paid" : "rejected", text.trim() || undefined);
      notify("success", dialog.kind === "paid" ? "Marked as paid." : "Rejected and points refunded.");
      setDialog(null);
    } else notify("error", res.error || "Update failed.");
  };

  const columns: Column<RedeemRequest>[] = [
    {
      key: "amount",
      header: "Amount",
      primary: true,
      nowrap: true,
      render: (r) => (
        <Box>
          <Typography fontWeight={600} fontSize={14}>
            {fmtPkr(r.pkrAmount)}
          </Typography>
          <Muted>{r.points.toLocaleString()} points</Muted>
        </Box>
      ),
    },
    { key: "status", header: "Status", nowrap: true, render: (r) => <StatusChip label={LABEL[r.status]} tone={TONE[r.status]} /> },
    {
      key: "account",
      header: "Pay to",
      maxWidth: 240,
      render: (r) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontSize={14} noWrap>
            {r.method || "—"} · {r.accountNumber || "—"}
          </Typography>
          <Muted>{r.accountName || "—"}</Muted>
        </Box>
      ),
    },
    { key: "user", header: "User ID", nowrap: true, render: (r) => <Mono value={shortId(r.uid)} full={r.uid} /> },
    { key: "created", header: "Requested", nowrap: true, render: (r) => fmtDate(r.createdAt, true) },
  ];

  return (
    <Section
      intro={`Payout requests from the app. Points are taken from the balance when the user asks; rejecting refunds them with a ledger entry. Rate: ${POINTS_PER_PKR} points = Rs 1.`}
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      toolbar={
        <>
        <SearchField value={term} onChange={setTerm} placeholder="Search loaded claims" label="Search claims" />
        <ToggleButtonGroup
          size="small"
          exclusive
          value={filter}
          onChange={(_, f: Filter | null) => f && setFilter(f)}
          aria-label="Status"
          sx={{ flexWrap: "wrap" }}
        >
          <ToggleButton value="pending">Pending</ToggleButton>
          <ToggleButton value="approved">Approved</ToggleButton>
          <ToggleButton value="paid">Paid</ToggleButton>
          <ToggleButton value="rejected">Rejected</ToggleButton>
          <ToggleButton value="all">All</ToggleButton>
        </ToggleButtonGroup>
        </>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(r) => r.docId}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        emptyTitle={t ? "No loaded claim matches" : filter === "all" ? "No payout claims yet" : `No ${LABEL[filter as RedeemStatus].toLowerCase()} claims`}
        emptyHint={t && paged.hasMore ? "Search covers the claims loaded so far; load more to look further back." : undefined}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={t ? `${rows.length} of ${paged.rows.length} loaded claims match` : `${rows.length} loaded`}
        actions={(r) => (
          <IconButton size="small" aria-label="Claim actions" onClick={(e) => setMenu({ el: e.currentTarget, row: r })}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
        detail={(r) => (
          <Facts
            items={[
              ["Claim ID", <Mono key="c" value={r.docId} />],
              ["User ID", <Mono key="u" value={r.uid || "—"} />],
              ["Account name", r.accountName || "—"],
              ["Note", r.note || "—"],
              ["CNIC verified", r.cnicVerified ? "Yes" : "No (the app no longer asks for it)"],
            ]}
          />
        )}
      />

      <Menu anchorEl={menu?.el} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {menu && [
          <MenuItem key="a" disabled={menu.row.status !== "pending"} onClick={() => (approve(menu.row), setMenu(null))}>
            Approve…
          </MenuItem>,
          <MenuItem
            key="p"
            disabled={menu.row.status !== "approved"}
            onClick={() => (setText(menu.row.note || ""), setDialog({ kind: "paid", row: menu.row }), setMenu(null))}
          >
            Mark paid…
          </MenuItem>,
          <MenuItem
            key="r"
            disabled={menu.row.status === "rejected" || menu.row.status === "paid"}
            sx={{ color: v.dangerInk }}
            onClick={() => (setText(""), setDialog({ kind: "reject", row: menu.row }), setMenu(null))}
          >
            Reject and refund…
          </MenuItem>,
        ]}
      </Menu>

      <Dialog open={Boolean(dialog)} onClose={busy ? undefined : () => setDialog(null)} fullWidth maxWidth="xs">
        <DialogTitle>{dialog?.kind === "paid" ? "Mark as paid" : "Reject and refund"}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: v.muted, mb: 2 }}>
            {dialog?.kind === "paid"
              ? `Records that ${fmtPkr(dialog.row.pkrAmount)} was sent to ${dialog.row.accountName || "the user"}. It does not send money.`
              : dialog
                ? `Returns ${dialog.row.points.toLocaleString()} points to the user's balance and writes an adjust entry in pointsTransactions.`
                : ""}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label={dialog?.kind === "paid" ? "Payment reference (optional)" : "Reason (required)"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialog(null)} disabled={busy} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            color={dialog?.kind === "reject" ? "error" : "primary"}
            disabled={busy || (dialog?.kind === "reject" && !text.trim())}
            onClick={submitDialog}
            data-testid="dialog-submit"
          >
            {dialog?.kind === "paid" ? "Mark paid" : "Reject and refund"}
          </Button>
        </DialogActions>
      </Dialog>
    </Section>
  );
}
