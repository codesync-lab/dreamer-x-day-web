"use client";

import React, { useState } from "react";
import { Box, Button, LinearProgress, Link, Stack, Typography } from "@mui/material";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { Facts, Muted, StatusChip } from "../ui/Page";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, num, str } from "../lib/firestore";
import { BONUS_CYCLE_DAYS, bonusTier, pkr } from "../lib/appConstants";

/**
 * The two blocks in a user's expanded row that carry app state the list
 * doesn't show: the daily-bonus streak and the CNIC submission.
 */

/**
 * users/{uid}.dailyBonus, read exactly as DailyBonusState.fromMap does
 * (lib/services/streak_service.dart:229-243) and written by the app at
 * lib/providers/firebase_provider.dart:917-920 (day rollover) and inside the
 * package-ad progress write (:939-964, :1083-1089). Fields: dayIndex 1..7,
 * adsToday, dayKey / weekStartKey (device-local "yyyy-MM-dd"), completedDays
 * (int list), accruedPoints.
 */
export type DailyBonus = {
  dayIndex: number;
  adsToday: number;
  dayKey: string;
  weekStartKey: string;
  completedDays: number[];
  accruedPoints: number;
};

export function readDailyBonus(raw: unknown): DailyBonus | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  const dayKey = str(m.dayKey);
  return {
    dayIndex: Math.min(BONUS_CYCLE_DAYS, Math.max(1, Math.trunc(num(m.dayIndex)) || 1)),
    adsToday: Math.trunc(num(m.adsToday)),
    dayKey,
    weekStartKey: str(m.weekStartKey) || dayKey,
    completedDays: Array.isArray(m.completedDays) ? m.completedDays.map((d) => Math.trunc(num(d))) : [],
    accruedPoints: Math.trunc(num(m.accruedPoints)),
  };
}

const localKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const daysBetween = (a: string, b: string) => {
  const x = Date.parse(a), y = Date.parse(b);
  return Number.isNaN(x) || Number.isNaN(y) ? 0 : Math.round((y - x) / 86_400_000);
};

const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box sx={{ border: `1px solid ${v.line}`, borderRadius: 2, p: 1.5, bgcolor: v.surface, minWidth: 0 }}>
    <Typography fontWeight={600} fontSize={14} sx={{ color: v.fg, mb: 1 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

export function DailyBonusBlock({ bonus }: { bonus: DailyBonus | null }) {
  if (!bonus) {
    return (
      <Block title="Daily bonus streak">
        <Muted>Not started. The app creates this the first time the user opens the home screen on a build with the streak.</Muted>
      </Block>
    );
  }
  const tier = bonusTier(bonus.dayIndex);
  const done = bonus.adsToday >= tier.ads;
  const today = localKey();
  const stale = bonus.dayKey !== "" && bonus.dayKey !== today;
  // What DailyBonusState.rolledTo (streak_service.dart:176-197) will do the
  // next time the app touches this state. The app rolls over lazily, so a
  // stored day in the past is normal for someone who hasn't opened it today.
  const next = !stale
    ? null
    : !done || daysBetween(bonus.dayKey, today) > 1 || bonus.dayIndex >= BONUS_CYCLE_DAYS
      ? "Resets to Day 1 when they next open the app (missed day or finished week). Accrued points are kept."
      : `Moves on to Day ${bonus.dayIndex + 1} when they next open the app.`;
  const pct = Math.min(100, Math.round((Math.min(bonus.adsToday, tier.ads) / tier.ads) * 100));

  return (
    <Block title="Daily bonus streak">
      <Stack spacing={1.25}>
        <Facts
          items={[
            ["Current day", `Day ${bonus.dayIndex} of ${BONUS_CYCLE_DAYS} (worth ${tier.points.toLocaleString()} points)`],
            [
              stale ? `Ads on ${bonus.dayKey}` : "Ads today",
              <Box key="ads" sx={{ maxWidth: 320 }}>
                <Typography fontSize={14}>
                  {Math.min(bonus.adsToday, tier.ads)} of {tier.ads} package ads{done ? " · day complete" : ""}
                </Typography>
                <LinearProgress variant="determinate" value={pct} sx={{ mt: 0.5, height: 6, borderRadius: 3, bgcolor: v.raised }} />
              </Box>,
            ],
            [
              "This week",
              <Stack key="wk" direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {Array.from({ length: BONUS_CYCLE_DAYS }, (_, i) => i + 1).map((d) => (
                  <StatusChip key={d} label={`Day ${d}`} tone={bonus.completedDays.includes(d) ? "success" : "neutral"} />
                ))}
              </Stack>,
            ],
            ["Week started", bonus.weekStartKey || "—"],
            [
              "Accrued, not paid",
              <Box key="acc">
                <Typography fontSize={14} fontWeight={600}>
                  {bonus.accruedPoints.toLocaleString()} points (≈ {pkr(bonus.accruedPoints)})
                </Typography>
                <Muted>Not in their wallet balance. The app only accrues the bonus for now (payout mode “deferred”).</Muted>
              </Box>,
            ],
            ...(next ? ([["Next", next]] as [string, React.ReactNode][]) : []),
          ]}
        />
      </Stack>
    </Block>
  );
}

/**
 * CNIC images: users/{uid}.cnicFrontImageUrl / cnicBackImageUrl, uploaded by
 * profile completion and sign-up (firebase_provider.dart:1542-1553,
 * otp_verification_screen.dart:163-178). The flag is users/{uid}.cnicVerified
 * (bool), the only thing the app reads for identity
 * (firebase_provider.dart:1866-1876). Images are shown only here, only after
 * a click, and their URLs are never logged.
 */
export function CnicBlock({
  uid,
  name,
  front,
  back,
  verified,
  onChange,
}: {
  uid: string;
  name: string;
  front: string;
  back: string;
  verified: boolean;
  onChange: (verified: boolean) => void;
}) {
  const { confirm, notify } = useFeedback();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitted = Boolean(front || back);

  const setFlag = async (next: boolean) => {
    const ok = await confirm({
      title: next ? "Mark CNIC as verified?" : "Mark CNIC as not verified?",
      message: next
        ? `Set cnicVerified to true for ${name}? Only do this after checking both sides match the account holder.\n\nThe current app does not check this flag before a payout, so this records your decision; it doesn't unlock anything today.`
        : `Set cnicVerified to false for ${name}?\n\nThe current app does not check this flag, so this doesn't block their payouts. Use it to record that the submission was rejected.`,
      confirmLabel: next ? "Mark verified" : "Mark not verified",
      danger: !next,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, "users", uid), { cnicVerified: next });
      onChange(next);
      notify("success", next ? "CNIC marked verified." : "CNIC marked not verified.");
    } catch (e) {
      notify("error", describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const Img = ({ src, label }: { src: string; label: string }) =>
    src ? (
      <Link href={src} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" sx={{ display: "block", width: "100%", maxWidth: 260 }}>
        <Box
          component="img"
          src={src}
          alt={`CNIC ${label}`}
          referrerPolicy="no-referrer"
          sx={{ width: "100%", aspectRatio: "16 / 10", objectFit: "contain", bgcolor: v.raised, borderRadius: 1.5, border: `1px solid ${v.line}`, display: "block" }}
        />
        <Muted>{label}</Muted>
      </Link>
    ) : (
      <Box sx={{ width: "100%", maxWidth: 260 }}>
        <Muted>{label}: not uploaded</Muted>
      </Box>
    );

  return (
    <Block title="Identity (CNIC)">
      <Stack spacing={1.25}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <StatusChip label={verified ? "Verified" : submitted ? "Submitted, not verified" : "Not submitted"} tone={verified ? "success" : submitted ? "warning" : "neutral"} />
          {submitted && !(front && back) && <Muted>Only one side uploaded.</Muted>}
        </Stack>
        {submitted &&
          (show ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Img src={front} label="Front" />
              <Img src={back} label="Back" />
            </Stack>
          ) : (
            <Box>
              <Button size="small" variant="outlined" onClick={() => setShow(true)}>
                Show CNIC images
              </Button>
            </Box>
          ))}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button size="small" variant="outlined" disabled={busy || verified || !submitted} onClick={() => setFlag(true)}>
            Mark verified
          </Button>
          <Button size="small" variant="outlined" color="inherit" disabled={busy || !verified} onClick={() => setFlag(false)}>
            Mark not verified
          </Button>
        </Stack>
        <Muted>
          The app doesn&apos;t gate payouts on this today: its identity check is never called, and it counts two uploaded images as verified whatever
          this flag says.
        </Muted>
      </Stack>
    </Block>
  );
}
