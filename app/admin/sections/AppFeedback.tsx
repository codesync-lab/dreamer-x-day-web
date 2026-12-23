"use client";

import React, { useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { collection, orderBy, query } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, RefreshButton, SearchField, Section, StatusChip, type Tone } from "../ui/Page";
import { fmtDate, num, shortId, str, usePagedQuery } from "../lib/firestore";

/**
 * Read-only. The app's Feedback screen (lib/views/info/feedback_screen.dart)
 * calls submitFeedback (lib/providers/firebase_provider.dart:1579-1597), which
 * adds a `feedback` document with userId, rating (1-5 stars, default 4,
 * feedback_screen.dart:17,150), feedbackType ('Suggestion' | 'Bug Report' |
 * 'Complaint', :193-215), message, and timestamp (server time). Nothing in the
 * app reads it back, and nothing here writes to it.
 */
type Item = { id: string; userId: string; rating: number; type: string; message: string; timestamp: unknown };

const TYPES = ["Suggestion", "Bug Report", "Complaint"] as const;
const TONE: Record<string, Tone> = { Suggestion: "info", "Bug Report": "warning", Complaint: "danger" };
type Filter = "all" | (typeof TYPES)[number];

export default function AppFeedback() {
  const [filter, setFilter] = useState<Filter>("all");
  const [term, setTerm] = useState("");
  const paged = usePagedQuery(
    "feedback",
    () => query(collection(db, "feedback"), orderBy("timestamp", "desc")),
    (s): Item => {
      const d = s.data();
      return { id: s.id, userId: str(d.userId), rating: Math.round(num(d.rating)), type: str(d.feedbackType), message: str(d.message), timestamp: d.timestamp };
    }
  );

  // Type and text filters apply to loaded entries (low volume; no index per type).
  const t = term.trim().toLowerCase();
  const rows = paged.rows.filter((r) => (filter === "all" || r.type === filter) && (!t || [r.message, r.userId].some((x) => x.toLowerCase().includes(t))));

  const stars = (n: number) => (n >= 1 && n <= 5 ? `${"★".repeat(n)}${"☆".repeat(5 - n)}` : "—");

  const columns: Column<Item>[] = [
    {
      key: "msg",
      header: "Feedback",
      primary: true,
      maxWidth: 420,
      render: (r) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontSize={14} fontWeight={600} noWrap title={r.message}>
            {r.message || "(empty)"}
          </Typography>
          <Muted>
            <span aria-label={`${r.rating} of 5 stars`}>{stars(r.rating)}</span>
          </Muted>
        </Box>
      ),
    },
    { key: "type", header: "Type", nowrap: true, render: (r) => (r.type ? <StatusChip label={r.type} tone={TONE[r.type] ?? "neutral"} /> : <Muted>—</Muted>) },
    { key: "rating", header: "Rating", nowrap: true, align: "right", hideOnCard: true, render: (r) => (r.rating ? `${r.rating} / 5` : "—") },
    { key: "user", header: "User ID", nowrap: true, render: (r) => <Mono value={shortId(r.userId)} full={r.userId} /> },
    { key: "date", header: "Sent", nowrap: true, render: (r) => fmtDate(r.timestamp, true) },
  ];

  return (
    <Section
      intro="What users sent from the app's Feedback screen, newest first. Read-only."
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      toolbar={
        <>
          <SearchField value={term} onChange={setTerm} placeholder="Search loaded feedback" label="Search feedback" />
          <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, f: Filter | null) => f && setFilter(f)} aria-label="Type">
            <ToggleButton value="all">All</ToggleButton>
            {TYPES.map((x) => (
              <ToggleButton key={x} value={x}>
                {x === "Bug Report" ? "Bugs" : `${x}s`}
              </ToggleButton>
            ))}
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
        emptyTitle={paged.rows.length ? "No loaded feedback matches" : "No feedback yet"}
        emptyHint={paged.rows.length && paged.hasMore ? "Filters apply to loaded feedback. Load more to look further back." : undefined}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={filter !== "all" || t ? `${rows.length} of ${paged.rows.length} loaded match` : `${paged.rows.length} loaded`}
        detail={(r) => (
          <Facts
            items={[
              ["Message", r.message || "—"],
              ["Rating", r.rating ? `${r.rating} of 5` : "—"],
              ["Type", r.type || "—"],
              ["User ID", <Mono key="u" value={r.userId || "—"} />],
              ["Feedback ID", <Mono key="f" value={r.id} />],
            ]}
          />
        )}
      />
    </Section>
  );
}
