import { describe, expect, it } from 'vitest';
import { isCategory, isNotFoundError, isReceiptPath, isSafeId, parseAmount, parseDate } from './validation';

describe('isSafeId', () => {
  it('accepts database cuids and the web app user ids', () => {
    expect(isSafeId('clx1abc2d0000qwerty123')).toBe(true);
    expect(isSafeId('user-1716000000000-k3j9x0abc')).toBe(true);
  });
  it('refuses anything that could escape the uploads folder', () => {
    expect(isSafeId('../etc')).toBe(false);
    expect(isSafeId('a/b')).toBe(false);
    expect(isSafeId('..')).toBe(false);
    expect(isSafeId('')).toBe(false);
    expect(isSafeId(undefined)).toBe(false);
    expect(isSafeId('x'.repeat(65))).toBe(false);
  });
});

describe('parseAmount', () => {
  it('reads numbers and numeric strings, rounded to cents', () => {
    expect(parseAmount(12.5)).toBe(12.5);
    expect(parseAmount('19.999')).toBe(20);
  });
  it('refuses zero, negatives, text and huge values', () => {
    expect(parseAmount(0)).toBeNull();
    expect(parseAmount(-5)).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('')).toBeNull();
    expect(parseAmount(Infinity)).toBeNull();
    expect(parseAmount(2_000_000)).toBeNull();
  });
});

describe('parseDate', () => {
  it('reads a form date', () => expect(parseDate('2026-03-04')?.toISOString()).toBe('2026-03-04T00:00:00.000Z'));
  it('refuses junk', () => {
    expect(parseDate('not a date')).toBeNull();
    expect(parseDate({})).toBeNull();
  });
});

describe('isCategory', () => {
  it('allows the five form categories only', () => {
    expect(isCategory('food')).toBe(true);
    expect(isCategory('other')).toBe(true);
    expect(isCategory('FOOD')).toBe(false);
    expect(isCategory('<script>')).toBe(false);
  });
});

describe('isReceiptPath', () => {
  it('allows paths made by the scan route', () => {
    expect(isReceiptPath('/uploads/user-1-abc/receipt-1716000000000.jpg')).toBe(true);
  });
  it('refuses other links', () => {
    expect(isReceiptPath('javascript:alert(1)')).toBe(false);
    expect(isReceiptPath('https://evil.example/x.jpg')).toBe(false);
    expect(isReceiptPath('/uploads/../secret/x.jpg')).toBe(false);
  });
});

describe('isNotFoundError', () => {
  it('spots Prisma P2025', () => {
    expect(isNotFoundError({ code: 'P2025' })).toBe(true);
    expect(isNotFoundError(new Error('boom'))).toBe(false);
    expect(isNotFoundError(null)).toBe(false);
  });
});
