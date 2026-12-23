"use client";

import React, { useEffect, useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { getAllPackages, type RewardPackage } from "@/app/firebase/packages";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";
import DataList, { type Column } from "../ui/DataList";
import { Muted, Note, RefreshButton, Section, StatusChip } from "../ui/Page";
import { v } from "../ui/tokens";
import { describeError, type LoadStatus } from "../lib/firestore";

/**
 * Read-only on purpose. The app never reads these documents: its
 * fetchPackages() (lib/providers/package_provider.dart:162-182) loads the
 * built-in defaults (:19-132) and then overwrites packages/1..7 with them
 * (:185-195) on every launch. An edit here would be thrown away the next time
 * anyone opens the app, so the panel no longer offers one.
 */
const SCHEDULE: Record<string, string> = {
  daily: "Daily",
  weekly: "Weekly",
  "15_days": "Every 15 days",
  "75_days": "Every 75 days",
  tuesday_friday: "Tuesday and Friday",
  "25th_of_month": "25th of each month",
  "24_hours": "Every 24 hours",
  "7_days": "Every 7 days",
  none: "Never",
};

export default function Packages() {
  const [rows, setRows] = useState<RewardPackage[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    setStatus("loading");
    getAllPackages()
      .then((r) => {
        setRows(r);
        setStatus("ready");
      })
      .catch((e) => {
        setError(describeError(e));
        setStatus("error");
      });
  }, [nonce]);

  const columns: Column<RewardPackage>[] = [
    {
      key: "name",
      header: "Package",
      primary: true,
      render: (p) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: p.color, flexShrink: 0 }} aria-hidden />
          <Box>
            <Typography fontWeight={600} fontSize={14}>
              {storeSafePackageName(p.name) || `Package ${p.id}`}
            </Typography>
            <Muted>#{p.id || p.docId}</Muted>
          </Box>
        </Stack>
      ),
    },
    { key: "on", header: "Shown", nowrap: true, render: (p) => <StatusChip label={p.isEnabled ? "On" : "Off"} tone={p.isEnabled ? "success" : "neutral"} /> },
    { key: "ads", header: "Ads", align: "right", nowrap: true, render: (p) => (p.hasAds ? p.totalAds.toLocaleString() : "No ads") },
    { key: "ppa", header: "Points / ad", align: "right", nowrap: true, render: (p) => p.pointsPerAd },
    { key: "sub", header: "Points if bought", align: "right", nowrap: true, render: (p) => p.subscriptionPoints.toLocaleString() },
    { key: "amt", header: "Price", align: "right", nowrap: true, render: (p) => `Rs ${p.amount.toLocaleString()}` },
    { key: "ref", header: "Refreshes", nowrap: true, render: (p) => SCHEDULE[p.refreshSchedule] ?? p.refreshSchedule },
    { key: "desc", header: "Description", maxWidth: 320, hideOnCard: false, render: (p) => <Typography fontSize={13} sx={{ color: v.muted }}>{p.description}</Typography> },
  ];

  return (
    <Section
      intro="The seven earning packages as the app last wrote them to Firestore."
      actions={<RefreshButton onClick={() => setNonce((n) => n + 1)} busy={status === "loading"} />}
      notes={
        <Note severity="warning" title="Packages are defined in the app's code, so they can't be edited here">
          The app ignores these documents: every launch it replaces <code>packages/1</code> to <code>packages/7</code> with the values built into
          the app (<code>package_provider.dart</code>). Changing a price, ad count or schedule needs an app update. This page shows the current values
          for reference.
        </Note>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(p) => p.docId}
        status={status}
        error={error}
        onRetry={() => setNonce((n) => n + 1)}
        emptyTitle="No package documents yet"
        emptyHint="The app writes them the first time anyone opens it."
      />
    </Section>
  );
}
