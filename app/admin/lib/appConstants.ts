/**
 * Values the Flutter app (dreamer-x-day, branch main) hard-codes, mirrored here
 * so the panel writes exactly what the app reads. Each block cites its source.
 */

/**
 * Top Earners categories. The app's Top Earners screen has one tab per entry
 * and queries `Winners.where('packageName', isEqualTo: <key>)`
 * (lib/views/winner/winners_screen.dart:21-32, lib/providers/firebase_provider.dart:655-667),
 * so `packageName` must be stored as the uppercase key or the entry only shows
 * under "All". The label is the app's own tab label (winners_screen.dart:34-46),
 * which matches the store-safe names in app/helpers/packageDisplay.ts.
 */
export const TOP_EARNER_CATEGORIES = [
  { key: "LOTTERY", label: "Starter Task" },
  { key: "DAILY", label: "Daily Task" },
  { key: "FORTNIGHTLY", label: "Biweekly Task" },
  { key: "PREMIUM", label: "Premium Task" },
  { key: "MYSTERY BOX", label: "Bonus Task" },
  { key: "ULTRA", label: "Ultra Task" },
  { key: "ELITE", label: "Elite Task" },
  { key: "GAMES", label: "Games" },
  { key: "SURVEYS", label: "Surveys" },
] as const;

export type TopEarnerKey = (typeof TOP_EARNER_CATEGORIES)[number]["key"];

/**
 * Maps whatever an entry has stored to a category key, for display and for
 * pre-filling the edit form. Old entries hold free text ("Starter Task",
 * "Daily task", "FORTNIGHLY"); those are matched by label or legacy spelling.
 * Returns null when nothing matches, so the UI can say "Not in any tab".
 */
export function topEarnerKey(raw: unknown): TopEarnerKey | null {
  const s = String(raw ?? "").trim().toUpperCase().replace(/\s+/g, " ");
  if (!s) return null;
  const legacy: Record<string, TopEarnerKey> = { FORTNIGHLY: "FORTNIGHTLY", MYSTERYBOX: "MYSTERY BOX" };
  if (legacy[s]) return legacy[s];
  const hit = TOP_EARNER_CATEGORIES.find((c) => c.key === s || c.label.toUpperCase() === s);
  return hit ? hit.key : null;
}

export function topEarnerLabel(key: string | null): string {
  return TOP_EARNER_CATEGORIES.find((c) => c.key === key)?.label ?? "";
}

/**
 * The seven packages, as the app defines them in code
 * (lib/providers/package_provider.dart:19-132). The app overwrites
 * Firestore `packages/1..7` with these on every load (:162-195), so these, not
 * Firestore, are what users see. Used for Analytics labels.
 */
export const APP_PACKAGES = [
  { id: 1, name: "Starter Task" },
  { id: 2, name: "Daily Task" },
  { id: 3, name: "Biweekly Task" },
  { id: 4, name: "Premium Task" },
  { id: 5, name: "Bonus Task" },
  { id: 6, name: "Ultra Task" },
  { id: 7, name: "Elite Task" },
] as const;

/** lib/constants/app_config.dart:7 — 250 points = Rs 1. */
export const POINTS_PER_PKR = 250;

export function pkr(points: number): string {
  const r = points / POINTS_PER_PKR;
  return `Rs ${r.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

/**
 * Manual points adjustment limits. The largest single package payout in the
 * app is Elite's 59,590 points (package_provider.dart:122), so one adjustment
 * of up to 100,000 points (Rs 400) covers any honest correction; anything above
 * is refused. Above 10,000 points (Rs 40) the admin confirms the amount again.
 */
export const ADJUST_HARD_CAP = 100_000;
export const ADJUST_CONFIRM_ABOVE = 10_000;
