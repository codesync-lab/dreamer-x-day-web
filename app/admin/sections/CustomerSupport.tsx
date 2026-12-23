"use client";

import React, { useState } from "react";
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { collection, doc, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, RefreshButton, SearchField, Section, StatusChip, type Tone } from "../ui/Page";
import { useFeedback } from "../ui/Feedback";
import { describeError, fmtDate, shortId, str, usePagedQuery } from "../lib/firestore";

/**
 * Support tickets. The app writes dateTime, fullName, issue, status, subject
 * and userId (lib/providers/firebase_provider.dart:2277-2294), and `status` is a
 * free-text box the user fills in themselves ("Status: Current status",
 * lib/views/support/customer_support_screen.dart:61,136). So `status` holds
 * things like "still not paid", never a workflow state, and the old filter on
 * it never matched.
 *
 * The panel's own state lives in a separate field, `adminStatus`, so the
 * user's text is kept and shown as written. Nothing in the app reads
 * CustomerSupport back, so the extra field is invisible to it. Tickets the old
 * panel already overwrote with "Pending"/"Reviewing"/"Completed" are read as
 * that state.
 */
type AdminStatus = "open" | "reviewing" | "completed";
const LABEL: Record<AdminStatus, string> = { open: "Open", reviewing: "Reviewing", completed: "Completed" };
const TONE: Record<AdminStatus, Tone> = { open: "warning", reviewing: "info", completed: "success" };

function readAdminStatus(d: Record<string, unknown>): { state: AdminStatus; userNote: string } {
  const own = str(d.adminStatus).toLowerCase();
  if (own === "open" || own === "reviewing" || own === "completed") return { state: own, userNote: str(d.status) };
  const legacy = str(d.status).trim().toLowerCase();
  if (legacy === "reviewing" || legacy === "completed") return { state: legacy, userNote: "" };
  if (legacy === "pending") return { state: "open", userNote: "" };
  return { state: "open", userNote: str(d.status) };
}

type Ticket = {
  id: string;
  userId: string;
  fullName: string;
  subject: string;
  issue: string;
  userNote: string;
  state: AdminStatus;
  dateTime: unknown;
};

type Filter = "all" | AdminStatus;

export default function CustomerSupport() {
  const { notify } = useFeedback();
  const [filter, setFilter] = useState<Filter>("all");
  const [term, setTerm] = useState("");

  const paged = usePagedQuery(
    "support",
    () => query(collection(db, "CustomerSupport"), orderBy("dateTime", "desc")),
    (s): Ticket => {
      const d = s.data();
      const { state, userNote } = readAdminStatus(d);
      return {
        id: s.id,
        userId: str(d.userId),
        fullName: str(d.fullName),
        subject: str(d.subject),
        issue: str(d.issue),
        userNote,
        state,
        dateTime: d.dateTime,
      };
    }
  );

  // Status and text filters apply to the tickets loaded so far; the footnote
  // says so. Support volume is low enough that this beats an index per state.
  const t = term.trim().toLowerCase();
  const rows = paged.rows.filter(
    (r) =>
      (filter === "all" || r.state === filter) &&
      (!t || [r.fullName, r.subject, r.userId, r.issue].some((x) => x.toLowerCase().includes(t)))
  );

  const setState = async (r: Ticket, state: AdminStatus) => {
    try {
      await updateDoc(doc(db, "CustomerSupport", r.id), { adminStatus: state });
      paged.update((rs) => rs.map((x) => (x.id === r.id ? { ...x, state } : x)));
      notify("success", `Ticket marked ${LABEL[state].toLowerCase()}.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const columns: Column<Ticket>[] = [
    {
      key: "subject",
      header: "Ticket",
      primary: true,
      maxWidth: 320,
      render: (r) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} fontSize={14} noWrap title={r.subject}>
            {r.subject || "(no subject)"}
          </Typography>
          <Muted>{r.fullName || "—"}</Muted>
        </Box>
      ),
    },
    { key: "state", header: "Status", nowrap: true, render: (r) => <StatusChip label={LABEL[r.state]} tone={TONE[r.state]} /> },
    { key: "note", header: "User's status note", maxWidth: 220, render: (r) => (r.userNote ? <Typography fontSize={13} noWrap title={r.userNote}>{r.userNote}</Typography> : <Muted>—</Muted>) },
    { key: "user", header: "User ID", nowrap: true, render: (r) => <Mono value={shortId(r.userId)} full={r.userId} /> },
    { key: "date", header: "Sent", nowrap: true, render: (r) => fmtDate(r.dateTime, true) },
  ];

  return (
    <Section
      intro="Requests sent from the app's Customer Support screen, newest first. The user writes their own “status” line; the status you set here is stored separately and never overwrites it."
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      toolbar={
        <>
          <SearchField value={term} onChange={setTerm} placeholder="Search loaded tickets" label="Search tickets" />
          <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, f: Filter | null) => f && setFilter(f)} aria-label="Status">
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="open">Open</ToggleButton>
            <ToggleButton value="reviewing">Reviewing</ToggleButton>
            <ToggleButton value="completed">Completed</ToggleButton>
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
        emptyTitle={paged.rows.length ? "No loaded ticket matches" : "No support tickets yet"}
        emptyHint={paged.rows.length && paged.hasMore ? "Filters apply to loaded tickets. Clear them and load more to search further back." : undefined}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={filter !== "all" || t ? `${rows.length} of ${paged.rows.length} loaded tickets match` : `${paged.rows.length} loaded`}
        detail={(r) => (
          <Stack spacing={1.5}>
            <Facts
              items={[
                ["Issue", r.issue || "—"],
                ["User's status note", r.userNote || "—"],
                ["User ID", <Mono key="u" value={r.userId || "—"} />],
                ["Ticket ID", <Mono key="t" value={r.id} />],
              ]}
            />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(Object.keys(LABEL) as AdminStatus[]).map((s) => (
                <Button key={s} size="small" variant={r.state === s ? "contained" : "outlined"} disabled={r.state === s} onClick={() => setState(r, s)}>
                  {LABEL[s]}
                </Button>
              ))}
            </Stack>
          </Stack>
        )}
      />
    </Section>
  );
}
