/**
 * Input checks for the expense routes. No imports, so they are easy to test.
 */

export const EXPENSE_CATEGORIES = ['food', 'transport', 'accommodation', 'activity', 'other'];
export const MAX_EXPENSE_AMOUNT = 1_000_000;

// Ids are cuids from the database, or the "user-<time>-<random>" id the web
// app makes. Letters, digits, "_" and "-" only. This matters because the
// user id becomes a folder name for saved receipts: a value like "../x"
// would point outside the uploads folder.
export function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

export function parseAmount(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0 || n > MAX_EXPENSE_AMOUNT) return null;
  return Math.round(n * 100) / 100;
}

export function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function isCategory(value: unknown): value is string {
  return typeof value === 'string' && EXPENSE_CATEGORIES.includes(value);
}

// Receipt links come from the scan route and look like /uploads/<user>/<file>.
export function isReceiptPath(value: unknown): value is string {
  return typeof value === 'string' && /^\/uploads\/[A-Za-z0-9_-]{1,64}\/[A-Za-z0-9._-]{1,128}$/.test(value) && !value.includes('..');
}

// Prisma's "record to update/delete not found" error.
export function isNotFoundError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2025';
}
