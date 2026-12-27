import { describe, expect, it } from 'vitest';
import {
  formatMonthYearId,
  getLastNDaysRangeIso,
  getMonthRangeIso,
  getTodayIsoDate,
  shiftIsoDate,
} from '../dateUtils';
import { createInitialOrders, createInitialPotongOrders } from '../../data/seedData';

describe('dateUtils', () => {
  it('formats local date as YYYY-MM-DD without UTC shift', () => {
    const localMidnight = new Date(2026, 11, 27, 0, 15, 0);
    expect(getTodayIsoDate(localMidnight)).toBe('2026-12-27');
  });

  it('shifts ISO dates by positive and negative days', () => {
    expect(shiftIsoDate(new Date(2026, 11, 27), -3)).toBe('2026-12-24');
    expect(shiftIsoDate('2026-12-01', -1)).toBe('2026-11-30');
  });

  it('formats Indonesian short month and year', () => {
    expect(formatMonthYearId(new Date(2026, 11, 27))).toBe('Des 2026');
    expect(formatMonthYearId(new Date(2026, 0, 5))).toBe('Jan 2026');
  });

  it('computes month range and last N days range', () => {
    const ref = new Date(2026, 11, 27);
    expect(getMonthRangeIso(ref)).toEqual({ start: '2026-12-01', end: '2026-12-27' });
    expect(getLastNDaysRangeIso(30, ref)).toEqual({ start: '2026-11-28', end: '2026-12-27' });
  });
});

describe('relative seedData factories', () => {
  it('generates orders and potongOrders relative to baseDate with valid links', () => {
    const ref = new Date(2026, 11, 27);
    const orders = createInitialOrders(ref);
    const potongOrders = createInitialPotongOrders(ref);

    expect(orders.some((o) => o.date === '2026-12-27')).toBe(true);
    expect(orders.every((o) => o.channel === 'online' || o.channel === 'walk-in')).toBe(true);
    expect(
      potongOrders.every((p) => typeof p.invoiceNo === 'string' && typeof p.recalculated === 'boolean')
    ).toBe(true);
  });
});
