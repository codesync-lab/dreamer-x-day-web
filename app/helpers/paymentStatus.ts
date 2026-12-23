/**
 * The one place that maps `Payments.status` between what Firestore stores and
 * what the IAP Payments page shows. Display and storage drifted before (the
 * panel wrote "Approved" while the app compares against 'approved'), so every
 * read and write of a payment status in the panel goes through here.
 *
 * Stored values are the ones the Flutter app (dreamer-x-day) reads:
 *  - 'approved' — written by every IAP unlock. getSubscriptionStatus() returns
 *    the raw value and earn_screen.dart compares it case-sensitively, so this
 *    must be lowercase exactly.
 *  - 'pending'  — written by the pre-IAP receipt-upload flow (now removed).
 *  - 'expired'  — written by the app when a package's progress is reset.
 *  - 'rejected' — never written by the app, but history.dart reads it, and any
 *    value other than 'pending'/'approved' leaves the package purchasable.
 */
export const PAYMENT_STATUS = {
  approved: 'approved',
  rejected: 'rejected',
  pending: 'pending',
  expired: 'expired',
} as const;

export type PaymentStatus = keyof typeof PAYMENT_STATUS | 'unknown';

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  approved: 'Approved',
  rejected: 'Rejected',
  pending: 'Pending',
  expired: 'Expired',
  unknown: 'Unknown',
};

/**
 * Reads a stored status, tolerating the shapes earlier panel versions wrote on
 * old receipt documents: booleans true/false (first version) and
 * "Approved"/"Rejected" (second version). Those legacy values are only
 * recognised for display; the panel never writes them.
 */
export function readPaymentStatus(raw: unknown): PaymentStatus {
  if (raw === true) return 'approved';
  if (raw === false) return 'rejected';
  const key = String(raw ?? '').trim().toLowerCase();
  if (key === 'true') return 'approved';
  if (key === 'false') return 'rejected';
  return key in PAYMENT_STATUS ? (key as PaymentStatus) : 'unknown';
}
