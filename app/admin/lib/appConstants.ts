/**
 * Values the Flutter app (dreamer-x-day, branch ahmed = local main 36aef33) hard-codes, mirrored here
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
 * (lib/providers/package_provider.dart:19-136). The app overwrites
 * Firestore `packages/1..7` with these on every load (:163-195), so these, not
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

/** lib/constants/app_config.dart:15 — 250 points = Rs 1. */
export const POINTS_PER_PKR = 250;

export function pkr(points: number): string {
  const r = points / POINTS_PER_PKR;
  return `Rs ${r.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

/**
 * Manual points adjustment limits. The largest single package payout in the
 * app is Elite's 59,590 points (package_provider.dart:126), so one adjustment
 * of up to 100,000 points (Rs 400) covers any honest correction; anything above
 * is refused. Above 10,000 points (Rs 40) the admin confirms the amount again.
 */
export const ADJUST_HARD_CAP = 100_000;
export const ADJUST_CONFIRM_ABOVE = 10_000;

/**
 * Whether a users/{uid} document is an active account, exactly as the app
 * decides it (lib/models/user_model.dart:17-22, `accountIsActive`): only
 * `false` or the string "false" (any case, trimmed) is blocked; missing or any
 * other value is active. The panel itself only ever writes booleans.
 */
export function accountIsActive(value: unknown): boolean {
  if (value === false) return false;
  if (typeof value === "string" && value.trim().toLowerCase() === "false") return false;
  return true;
}

/**
 * The 7-day daily-bonus ladder (lib/services/streak_service.dart:354-360,
 * `StreakService.dailyBonusTiers`; cycle length :335). Watch `ads` package ads
 * on day `day` to earn `points`. Code constants in the app, mirrored for
 * display only: changing them here changes nothing in the app.
 */
export const BONUS_CYCLE_DAYS = 7;
export const DAILY_BONUS_TIERS = [
  { day: 1, points: 500, ads: 15 },
  { day: 2, points: 700, ads: 25 },
  { day: 3, points: 900, ads: 35 },
  { day: 4, points: 1100, ads: 45 },
  { day: 5, points: 1300, ads: 55 },
  { day: 6, points: 1500, ads: 57 },
  { day: 7, points: 1700, ads: 59 },
] as const;

/** StreakService.tierForDay (streak_service.dart:364-365): clamps to 1..7. */
export function bonusTier(day: number) {
  return DAILY_BONUS_TIERS[Math.min(BONUS_CYCLE_DAYS, Math.max(1, Math.trunc(day) || 1)) - 1];
}

/** Referrer credit, app_config.dart:21-22: Rs 300, i.e. 75,000 points. */
export const REFERRAL_BONUS_PKR = 300;
export const REFERRAL_BONUS_POINTS = REFERRAL_BONUS_PKR * POINTS_PER_PKR;
