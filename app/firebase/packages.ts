import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { storeSafePackageName } from '@/app/helpers/packageDisplay';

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

export type PackagePatch = {
  name: string;
  description: string;
  hasAds: boolean;
  hasSubscription: boolean;
  totalAds: number;
  pointsPerAd: number;
  subscriptionPoints: number;
  amount: number;
  isEnabled: boolean;
  refreshSchedule: string;
};

export async function updatePackage(
  docId: string,
  patch: PackagePatch
): Promise<{ success: boolean; error?: string }> {
  try {
    const name = storeSafePackageName(patch.name) || patch.name.trim();
    if (!name) return { success: false, error: 'Name is required.' };
    if (!Number.isFinite(patch.totalAds) || patch.totalAds < 0) {
      return { success: false, error: 'Total ads must be 0 or more.' };
    }
    if (!Number.isFinite(patch.pointsPerAd) || patch.pointsPerAd < 0) {
      return { success: false, error: 'Points per ad must be 0 or more.' };
    }
    await updateDoc(doc(db, 'packages', docId), {
      name,
      description: patch.description.trim(),
      hasAds: patch.hasAds,
      hasSubscription: patch.hasSubscription,
      totalAds: patch.totalAds,
      pointsPerAd: patch.pointsPerAd,
      subscriptionPoints: patch.subscriptionPoints,
      amount: patch.amount,
      isEnabled: patch.isEnabled,
      refreshSchedule: patch.refreshSchedule || 'none',
    });
    return { success: true };
  } catch (error) {
    console.error('updatePackage', error);
    const message = error instanceof Error ? error.message : 'Failed to update package.';
    return { success: false, error: message };
  }
}
