import {
  collection,
  doc,
  getDocs,
  query,
  orderBy,
  runTransaction,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export type RedeemStatus = 'pending' | 'approved' | 'rejected' | 'paid';

export type RedeemRequest = {
  docId: string;
  uid: string;
  points: number;
  pkrAmount: number;
  method: string;
  accountName: string;
  accountNumber: string;
  status: RedeemStatus;
  cnicVerified: boolean;
  note: string;
  createdAt: Date | null;
};

const POINTS_PER_PKR = 250;

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return new Date((value as { seconds: number }).seconds * 1000);
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function normalizeStatus(raw: unknown): RedeemStatus {
  const s = String(raw ?? 'pending').toLowerCase();
  if (s === 'approved' || s === 'rejected' || s === 'paid' || s === 'pending') {
    return s;
  }
  if (s === 'true' || s === 'approved') return 'approved';
  return 'pending';
}

export function pointsToPkr(points: number): number {
  return points / POINTS_PER_PKR;
}

export async function getAllRedeemRequests(): Promise<RedeemRequest[]> {
  const collectionRef = collection(db, 'redeemRequests');
  let snapshot;
  try {
    snapshot = await getDocs(query(collectionRef, orderBy('createdAt', 'desc')));
  } catch {
    snapshot = await getDocs(collectionRef);
  }

  return snapshot.docs.map((d) => {
    const data = d.data();
    const points = Number(data.points ?? 0);
    return {
      docId: d.id,
      uid: data.uid || '',
      points,
      pkrAmount:
        data.pkrAmount != null
          ? Number(data.pkrAmount)
          : pointsToPkr(points),
      method: data.method || '',
      accountName: data.accountName || '',
      accountNumber: data.accountNumber || '',
      status: normalizeStatus(data.status),
      cnicVerified: Boolean(data.cnicVerified),
      note: data.note || '',
      createdAt: toDate(data.createdAt),
    };
  });
}

export async function updateRedeemStatus(
  docId: string,
  status: Extract<RedeemStatus, 'approved' | 'paid'>,
  note?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await runTransaction(db, async (tx) => {
      const claimRef = doc(db, 'redeemRequests', docId);
      const claimSnap = await tx.get(claimRef);
      if (!claimSnap.exists()) throw new Error('Claim not found');

      const current = normalizeStatus(claimSnap.data()?.status);
      if (status === 'approved' && current !== 'pending') {
        throw new Error(`Cannot approve a ${current} claim`);
      }
      if (status === 'paid' && current !== 'approved') {
        throw new Error(`Cannot mark a ${current} claim as paid`);
      }

      const payload: { status: RedeemStatus; note?: string } = { status };
      if (note !== undefined) payload.note = note;
      tx.update(claimRef, payload);
    });
    return { success: true };
  } catch (error) {
    console.error('updateRedeemStatus', error);
    const message =
      error instanceof Error ? error.message : 'Failed to update redeem request.';
    return { success: false, error: message };
  }
}

/** Reject claim and refund points atomically (user.points + ledger + claim status). */
export async function rejectRedeemWithRefund(
  request: RedeemRequest,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await runTransaction(db, async (tx) => {
      const claimRef = doc(db, 'redeemRequests', request.docId);
      const userRef = doc(db, 'users', request.uid);
      const claimSnap = await tx.get(claimRef);
      const userSnap = await tx.get(userRef);

      if (!claimSnap.exists()) throw new Error('Claim not found');
      if (!userSnap.exists()) throw new Error('User not found');

      const currentStatus = normalizeStatus(claimSnap.data()?.status);
      if (currentStatus === 'rejected' || currentStatus === 'paid') {
        throw new Error(`Cannot reject a ${currentStatus} claim`);
      }

      const currentPoints = Number(userSnap.data()?.points ?? 0);
      const refund = Number(claimSnap.data()?.points ?? request.points ?? 0);
      const balanceAfter = currentPoints + refund;

      tx.update(userRef, { points: balanceAfter });
      tx.update(claimRef, {
        status: 'rejected',
        note: reason || 'Rejected by admin',
      });

      const txnRef = doc(collection(db, 'pointsTransactions'));
      tx.set(txnRef, {
        uid: request.uid,
        amount: refund,
        balanceAfter,
        type: 'adjust',
        title: 'Redeem rejected — refund',
        note: reason || `Refund for redeemRequests/${request.docId}`,
        createdAt: Timestamp.now(),
      });
    });
    return { success: true };
  } catch (error) {
    console.error('rejectRedeemWithRefund', error);
    const message =
      error instanceof Error ? error.message : 'Failed to reject and refund.';
    return { success: false, error: message };
  }
}

/** Manual points adjust with audit ledger entry. */
export async function adjustUserPoints(
  uid: string,
  delta: number,
  reason: string
): Promise<{ success: boolean; error?: string; balanceAfter?: number }> {
  try {
    let balanceAfter = 0;
    await runTransaction(db, async (tx) => {
      const userRef = doc(db, 'users', uid);
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) throw new Error('User not found');

      const currentPoints = Number(userSnap.data()?.points ?? 0);
      balanceAfter = currentPoints + delta;
      if (balanceAfter < 0) throw new Error('Resulting balance cannot be negative');

      tx.update(userRef, { points: balanceAfter });

      const txnRef = doc(collection(db, 'pointsTransactions'));
      tx.set(txnRef, {
        uid,
        amount: delta,
        balanceAfter,
        type: 'adjust',
        title: 'Admin points adjustment',
        note: reason || 'Admin adjustment',
        createdAt: Timestamp.now(),
      });
    });
    return { success: true, balanceAfter };
  } catch (error) {
    console.error('adjustUserPoints', error);
    const message =
      error instanceof Error ? error.message : 'Failed to adjust points.';
    return { success: false, error: message };
  }
}
