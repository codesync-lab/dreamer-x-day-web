"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import DataList, { type Column } from "../ui/DataList";
import { Facts, Mono, Muted, Note, RefreshButton, SearchField, Section, StatusChip } from "../ui/Page";
import { v } from "../ui/tokens";
import { fmtDate, str, usePagedQuery } from "../lib/firestore";
import { REFERRAL_BONUS_PKR, REFERRAL_BONUS_POINTS } from "../lib/appConstants";

/**
 * Read-only. How the app does referrals:
 *  - every user gets an 8-character `referralCode` (firebase_provider.dart:552,
 *    :1751, :1417-1423); invite_a_friend.dart:68-76 shows it;
 *  - a new user may type someone's code at sign-up; it is stored as
 *    `referredBy` on the NEW user's doc (:1505-1506, register.dart:150-151);
 *  - when that new user buys the All-Access Pass, the all-packages bundle or the
 *    spin wheel (callers at :104, :1159, :2821), _processReferralBonusIfEligible
 *    (:2972-3030) finds the user whose referralCode equals referredBy exactly
 *    (trimmed, case-sensitive), credits them Rs 300 (75,000 points), and sets
 *    `referralBonusGranted: true` on the new user's doc. A blocked referrer is
 *    skipped and left ungranted.
 * So the list is "users with a referredBy", and the referrer is looked up by code.
 */
type Row = {
  id: string;
  fullName: string;
  email: string;
  code: string;
  granted: boolean;
  createdAt: unknown;
};
type Referrer = { id: string; fullName: string; email: string } | null;
type Filter = "all" | "granted" | "waiting";

export default function Referrals() {
  const [filter, setFilter] = useState<Filter>("all");
  const [term, setTerm] = useState("");
  // Inequality on referredBy keeps only users who typed a code; Firestore
  // orders by that field, which the page cursor follows.
  const paged = usePagedQuery(
    "referrals",
    () => query(collection(db, "users"), where("referredBy", ">", "")),
    (s): Row => {
      const d = s.data();
      return { id: s.id, fullName: str(d.fullName), email: str(d.email), code: str(d.referredBy).trim(), granted: d.referralBonusGranted === true, createdAt: d.createdAt };
    }
  );

  // Referrers, resolved per loaded page: one `in` query per 30 new codes.
  const [referrers, setReferrers] = useState<Record<string, Referrer>>({});
  const asked = useRef(new Set<string>());
  useEffect(() => {
    const codes = [...new Set(paged.rows.map((r) => r.code))].filter((c) => c && !asked.current.has(c));
    if (!codes.length) return;
    codes.forEach((c) => asked.current.add(c));
    for (let i = 0; i < codes.length; i += 30) {
      const chunk = codes.slice(i, i + 30);
      getDocs(query(collection(db, "users"), where("referralCode", "in", chunk)))
        .then((snap) => {
          const found: Record<string, Referrer> = Object.fromEntries(chunk.map((c) => [c, null]));
          snap.docs.forEach((d) => (found[str(d.data().referralCode)] = { id: d.id, fullName: str(d.data().fullName), email: str(d.data().email) }));
          setReferrers((r) => ({ ...r, ...found }));
        })
        .catch(() => chunk.forEach((c) => asked.current.delete(c)));
    }
  }, [paged.rows]);

  const t = term.trim().toLowerCase();
  const rows = paged.rows.filter((r) => {
    if (filter === "granted" && !r.granted) return false;
    if (filter === "waiting" && r.granted) return false;
    const ref = referrers[r.code];
    return !t || [r.fullName, r.email, r.code, r.id, ref?.fullName ?? "", ref?.email ?? ""].some((x) => x.toLowerCase().includes(t));
  });

  const referrerCell = (r: Row) => {
    const ref = referrers[r.code];
    if (ref === undefined) return <Muted>Looking up…</Muted>;
    if (ref === null) return <StatusChip label="No account has this code" tone="warning" />;
    return (
      <Box sx={{ minWidth: 0 }}>
        <Typography fontSize={14} noWrap title={ref.fullName}>
          {ref.fullName || "—"}
        </Typography>
        <Typography fontSize={13} sx={{ color: v.muted }} noWrap title={ref.email}>
          {ref.email || ref.id}
        </Typography>
      </Box>
    );
  };

  const columns: Column<Row>[] = [
    {
      key: "who",
      header: "Referred user",
      primary: true,
      maxWidth: 260,
      render: (r) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} fontSize={14} noWrap title={r.fullName}>
            {r.fullName || "—"}
          </Typography>
          <Typography fontSize={13} sx={{ color: v.muted }} noWrap title={r.email}>
            {r.email || r.id}
          </Typography>
        </Box>
      ),
    },
    { key: "code", header: "Code used", nowrap: true, render: (r) => <Mono value={r.code} /> },
    { key: "ref", header: "Referrer", maxWidth: 260, render: referrerCell },
    {
      key: "credit",
      header: `Rs ${REFERRAL_BONUS_PKR} credit`,
      nowrap: true,
      render: (r) => <StatusChip label={r.granted ? "Granted" : "Not yet"} tone={r.granted ? "success" : "neutral"} />,
    },
    { key: "joined", header: "Joined", nowrap: true, render: (r) => fmtDate(r.createdAt) },
  ];

  return (
    <Section
      intro={`Who signed up with someone's referral code, and whether the referrer got the Rs ${REFERRAL_BONUS_PKR} (${REFERRAL_BONUS_POINTS.toLocaleString()} points) credit. Read-only.`}
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      notes={
        <Note title="When the credit is granted">
          The app credits the referrer once, when the referred user buys the All-Access Pass, the all-packages bundle or the spin wheel. “Not
          yet” means no such purchase yet, the code matches no account (codes are case-sensitive), or the referrer was blocked at the time.
        </Note>
      }
      toolbar={
        <>
          <SearchField value={term} onChange={setTerm} placeholder="Search loaded referrals" label="Search referrals" />
          <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, f: Filter | null) => f && setFilter(f)} aria-label="Credit">
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="granted">Granted</ToggleButton>
            <ToggleButton value="waiting">Not yet</ToggleButton>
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
        emptyTitle={paged.rows.length ? "No loaded referral matches" : "No referrals yet"}
        emptyHint={paged.rows.length && paged.hasMore ? "Filters apply to loaded referrals. Load more to look further." : undefined}
        hasMore={paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={filter !== "all" || t ? `${rows.length} of ${paged.rows.length} loaded match` : `${paged.rows.length} loaded`}
        detail={(r) => {
          const ref = referrers[r.code];
          return (
            <Facts
              items={[
                ["Referred user ID", <Mono key="u" value={r.id} />],
                ["Code used", <Mono key="c" value={r.code} />],
                ["Referrer ID", ref ? <Mono key="r" value={ref.id} /> : ref === null ? "No account has this code" : "Looking up…"],
                ["Credit", r.granted ? `Granted: Rs ${REFERRAL_BONUS_PKR} credited to the referrer` : "Not granted yet"],
              ]}
            />
          );
        }}
      />
    </Section>
  );
}
