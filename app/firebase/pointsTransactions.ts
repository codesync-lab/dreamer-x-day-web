import {
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export type PointsTxn = {
  docId: string;
  uid: string;
  amount: number;
  balanceAfter: number;
  type: string;
  title: string;
  note: string;
  createdAt: Date | null;
};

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

export async function getPointsTransactionsByUid(uid: string): Promise<PointsTxn[]> {
  const ref = collection(db, 'pointsTransactions');
  let snapshot;
  try {
    snapshot = await getDocs(
      query(ref, where('uid', '==', uid), orderBy('createdAt', 'desc'))
    );
  } catch {
    snapshot = await getDocs(query(ref, where('uid', '==', uid)));
  }

  const rows = snapshot.docs.map((d) => {
    const data = d.data();
    return {
      docId: d.id,
      uid: data.uid || uid,
      amount: Number(data.amount ?? 0),
      balanceAfter: Number(data.balanceAfter ?? 0),
      type: String(data.type ?? ''),
      title: String(data.title ?? ''),
      note: String(data.note ?? ''),
      createdAt: toDate(data.createdAt),
    };
  });

  rows.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
  return rows;
}
