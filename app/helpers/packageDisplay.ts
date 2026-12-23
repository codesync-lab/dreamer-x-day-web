/** Legacy Firestore package names → Play-store-safe labels. */
const LEGACY_NAMES: Record<string, string> = {
  LOTTERY: 'Starter Task',
  DAILY: 'Daily Task',
  FORTNIGHTLY: 'Biweekly Task',
  FORTNIGHLY: 'Biweekly Task',
  PREMIUM: 'Premium Task',
  'MYSTERY BOX': 'Bonus Task',
  MYSTERYBOX: 'Bonus Task',
  ULTRA: 'Ultra Task',
  ELITE: 'Elite Task',
};

export function storeSafePackageName(raw: string | null | undefined): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  const key = trimmed.toUpperCase().replace(/\s+/g, ' ');
  return LEGACY_NAMES[key] ?? trimmed;
}

export function isLegacyPackageName(raw: string | null | undefined): boolean {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return false;
  const key = trimmed.toUpperCase().replace(/\s+/g, ' ');
  return key in LEGACY_NAMES;
}
