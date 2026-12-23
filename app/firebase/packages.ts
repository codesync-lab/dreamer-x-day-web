import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';

export const REFRESH_SCHEDULES = [
  'daily',
  '24_hours',
  '7_days',
  '15_days',
  '75_days',
  'none',
] as const;

export type RefreshSchedule = (typeof REFRESH_SCHEDULES)[number] | string;

export type RewardPackage = {
  docId: string;
  id: number;
  name: string;
  description: string;
  hasAds: boolean;
  hasSubscription: boolean;
  totalAds: number;
  pointsPerAd: number;
  subscriptionPoints: number;
  amount: number;
  addCounter: number;
  isEnabled: boolean;
  color: string;
  refreshSchedule: string;
};

function num(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function mapPackage(docId: string, data: Record<string, unknown>): RewardPackage {
  const id = num(data.id ?? docId, 0);
  return {
    docId,
    id,
    name: String(data.name ?? ''),
    description: String(data.description ?? ''),
    hasAds: Boolean(data.hasAds),
    hasSubscription: Boolean(data.hasSubscription),
    totalAds: num(data.totalAds),
    pointsPerAd: num(data.pointsPerAd),
    subscriptionPoints: num(data.subscriptionPoints),
    amount: num(data.amount),
    addCounter: num(data.addCounter),
    isEnabled: data.isEnabled !== false,
    color: String(data.color ?? '#FF7A30'),
    refreshSchedule: String(data.refreshSchedule ?? 'none'),
  };
}

export async function getAllPackages(): Promise<RewardPackage[]> {
  const snapshot = await getDocs(collection(db, 'packages'));
  return snapshot.docs
    .map((d) => mapPackage(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => a.id - b.id || a.docId.localeCompare(b.docId));
}

// No update function: the app overwrites packages/1..7 with its built-in
// defaults on every launch (dreamer-x-day lib/providers/package_provider.dart:162-195),
// so any edit made from the panel would be discarded. See app/admin/sections/Packages.tsx.
