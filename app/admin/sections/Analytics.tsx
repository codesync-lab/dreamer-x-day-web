"use client";

import React, { useEffect, useState } from "react";
import { Box, Paper, Stack, Tooltip, Typography } from "@mui/material";
import {
  collection,
  count,
  getAggregateFromServer,
  getCountFromServer,
  query,
  sum,
  Timestamp,
  where,
  type Query,
} from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { Note, RefreshButton, Section } from "../ui/Page";
import { StateBlock } from "../ui/DataList";
import { v } from "../ui/tokens";
import { describeError } from "../lib/firestore";
import { APP_PACKAGES, pkr } from "../lib/appConstants";

/**
 * Real figures only. The old page read analytics/user_analytics, which
 * nothing in the app writes, and drew package bars from Math.random().
 *
 * Every number here is a server-side aggregate (count / sum) over a
 * collection the app really writes. Firestore bills an aggregate as one read
 * per 1,000 index entries matched (minimum one), so the whole page costs
 * roughly 20 reads per load, not one read per document. Nothing is fetched
 * until this section is opened, and only again on Reload.
 */

type Figure = { value: number | null; error?: string };
type Figures = Record<string, Figure>;

const DAY = 24 * 60 * 60 * 1000;

async function countOf(q: Query): Promise<number> {
  return (await getCountFromServer(q)).data().count;
}

async function sumOf(q: Query, field: string): Promise<{ n: number; total: number }> {
  const r = (await getAggregateFromServer(q, { n: count(), total: sum(field) })).data();
  return { n: r.n, total: r.total ?? 0 };
}

async function loadFigures(): Promise<Figures> {
  const now = Date.now();
  const users = collection(db, "users");
  const payments = collection(db, "Payments");
  const redeem = collection(db, "redeemRequests");

  const jobs: Record<string, () => Promise<number>> = {
    // users.createdAt / lastLoginAt are epoch millis (firebase_provider.dart:226-228).
    users: () => countOf(users),
    admins: () => countOf(query(users, where("isAdmin", "==", true))),
    newUsers7d: () => countOf(query(users, where("createdAt", ">=", now - 7 * DAY))),
    signedIn24h: () => countOf(query(users, where("lastLoginAt", ">=", now - DAY))),
    approvedPayments: () => countOf(query(payments, where("status", "==", "approved"))),
    // pointsTransactions.createdAt is a server timestamp (firebase_provider.dart:1655-1663).
    ledger7d: () => countOf(query(collection(db, "pointsTransactions"), where("createdAt", ">=", Timestamp.fromMillis(now - 7 * DAY)))),
    tickets: () => countOf(collection(db, "CustomerSupport")),
    allAccess: () => countOf(query(payments, where("packageName", "==", "All-Access Pass"))),
    allPackages: () => countOf(query(payments, where("packageName", "==", "All Packages Subscription"))),
  };
  // Per-package purchases: receipts written since the app started storing
  // packageId (firebase_provider.dart:1120-1130). Older receipts have none.
  for (const p of APP_PACKAGES) jobs[`pkg${p.id}`] = () => countOf(query(payments, where("packageId", "==", p.id)));

  const sums: Record<string, () => Promise<{ n: number; total: number }>> = {
    redeemPending: () => sumOf(query(redeem, where("status", "==", "pending")), "pkrAmount"),
    redeemPaid: () => sumOf(query(redeem, where("status", "==", "paid")), "pkrAmount"),
    // Daily-bonus points earned but not credited (payout mode "deferred",
    // lib/services/streak_service.dart:22-25; accrued at :155-166). A
    // liability until someone decides how it is paid.
    bonusOwed: () => sumOf(query(users, where("dailyBonus.accruedPoints", ">", 0)), "dailyBonus.accruedPoints"),
  };

  const out: Figures = {};
  await Promise.all([
    ...Object.entries(jobs).map(async ([k, run]) => {
      try {
        out[k] = { value: await run() };
      } catch (e) {
        out[k] = { value: null, error: describeError(e) };
      }
    }),
    ...Object.entries(sums).map(async ([k, run]) => {
      try {
        const r = await run();
        out[`${k}Count`] = { value: r.n };
        out[`${k}Total`] = { value: r.total };
      } catch (e) {
        out[`${k}Count`] = out[`${k}Total`] = { value: null, error: describeError(e) };
      }
    }),
  ]);
  return out;
}

function Tile({ label, figure, format, hint }: { label: string; figure?: Figure; format?: (n: number) => string; hint?: string }) {
  const failed = !figure || figure.value == null;
  return (
    <Paper variant="outlined" sx={{ p: 2, borderColor: v.line, bgcolor: v.surface, minWidth: 0 }} data-tile>
      <Typography variant="body2" sx={{ color: v.muted }}>
        {label}
      </Typography>
      <Tooltip title={failed ? figure?.error ?? "Not loaded" : ""}>
        <Typography sx={{ fontSize: 28, fontWeight: 600, color: failed ? v.muted : v.fg, lineHeight: 1.3 }}>
          {failed ? "—" : format ? format(figure!.value!) : figure!.value!.toLocaleString()}
        </Typography>
      </Tooltip>
      {hint && (
        <Typography variant="caption" sx={{ color: v.muted }}>
          {hint}
        </Typography>
      )}
    </Paper>
  );
}

const rs = (n: number) => `Rs ${Math.round(n).toLocaleString()}`;

export default function Analytics() {
  const [figures, setFigures] = useState<Figures | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let live = true;
    setState("loading");
    loadFigures()
      .then((f) => {
        if (!live) return;
        setFigures(f);
        // All failed (e.g. offline or rules) → one error state, not 20 dashes.
        setState(Object.values(f).every((x) => x.value == null) ? "error" : "ready");
      })
      .catch(() => live && setState("error"));
    return () => {
      live = false;
    };
  }, [nonce]);

  const f = figures ?? {};
  const bars = [
    ...APP_PACKAGES.map((p) => ({ key: `pkg${p.id}`, label: p.name })),
    { key: "allAccess", label: "All-Access Pass" },
    { key: "allPackages", label: "All packages bundle" },
  ];
  const max = Math.max(1, ...bars.map((b) => f[b.key]?.value ?? 0));

  return (
    <Section
      intro="Live counts from the app's own collections, computed by Firestore when you open this page."
      actions={<RefreshButton onClick={() => setNonce((n) => n + 1)} busy={state === "loading"} />}
      notes={
        <Note>
          The app has no analytics feed (nothing writes <code>analytics/user_analytics</code>), so there is no “online now” or
          per-day activity. These are totals the data supports. A dash means that figure couldn't be read; hover it for the reason.
        </Note>
      }
    >
      {state === "loading" ? (
        <StateBlock kind="loading" />
      ) : state === "error" ? (
        <StateBlock kind="error" title="Couldn't load any figures" hint={Object.values(f)[0]?.error} onRetry={() => setNonce((n) => n + 1)} />
      ) : (
        <Stack spacing={3} sx={{ p: 2 }}>
          <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 200px), 1fr))" }}>
            <Tile label="Users" figure={f.users} />
            <Tile label="New users, last 7 days" figure={f.newUsers7d} />
            <Tile label="Signed in, last 24 hours" figure={f.signedIn24h} />
            <Tile label="Admins" figure={f.admins} />
            <Tile label="Approved payments" figure={f.approvedPayments} />
            <Tile label="Point movements, last 7 days" figure={f.ledger7d} hint="pointsTransactions entries" />
            <Tile label="Payouts waiting" figure={f.redeemPendingTotal} format={rs} hint={f.redeemPendingCount?.value != null ? `${f.redeemPendingCount.value} pending claims` : undefined} />
            <Tile label="Paid out" figure={f.redeemPaidTotal} format={rs} hint={f.redeemPaidCount?.value != null ? `${f.redeemPaidCount.value} paid claims` : undefined} />
            <Tile label="Support tickets" figure={f.tickets} />
            <Tile
              label="Daily bonus owed"
              figure={f.bonusOwedTotal}
              format={(n) => `${n.toLocaleString()} pts`}
              hint={f.bonusOwedTotal?.value != null ? `≈ ${pkr(f.bonusOwedTotal.value)} · ${f.bonusOwedCount?.value ?? 0} users · not paid yet` : undefined}
            />
          </Box>

          <Box>
            <Typography fontWeight={600} sx={{ color: v.fg }}>
              Purchases by package
            </Typography>
            <Typography variant="body2" sx={{ color: v.muted, mb: 1.5 }}>
              Payment records naming each package. Receipts from before the app stored a package ID aren't counted per package.
            </Typography>
            <Stack spacing={1}>
              {bars.map((b) => {
                const val = f[b.key]?.value;
                return (
                  <Box key={b.key} sx={{ display: "grid", gridTemplateColumns: "minmax(96px, 160px) minmax(0, 1fr) 56px", alignItems: "center", gap: 1.5 }}>
                    <Typography variant="body2" sx={{ color: v.fgSoft }} noWrap>
                      {b.label}
                    </Typography>
                    <Tooltip title={val == null ? f[b.key]?.error ?? "" : `${b.label}: ${val.toLocaleString()} purchases`}>
                      <Box sx={{ height: 12, borderRadius: 1, bgcolor: v.raised, overflow: "hidden" }}>
                        <Box sx={{ height: "100%", width: `${val ? (val / max) * 100 : 0}%`, bgcolor: v.primary, borderRadius: 1 }} />
                      </Box>
                    </Tooltip>
                    <Typography variant="body2" sx={{ color: v.fg, textAlign: "right" }}>
                      {val == null ? "—" : val.toLocaleString()}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Stack>
      )}
    </Section>
  );
}
