import type { Subscription } from '@/domain/types';
import { spendForMonth, totalMonthlyEquivalent } from './calculations';

export interface MonthPoint {
  year: number;
  month0: number;
  label: string; // "ene 26"
  amount: number;
}

import { fmtMonthLabel } from '@/utils/date';

/** Histórico (o futuro) de gasto mes a mes, alrededor de `anchor`. */
export function monthlySeries(subs: Subscription[], monthsBack: number, monthsAhead: number, anchor = new Date()): MonthPoint[] {
  const points: MonthPoint[] = [];
  for (let i = -monthsBack; i <= monthsAhead; i++) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() + i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    points.push({
      year: y,
      month0: m,
      label: fmtMonthLabel(y, m),
      amount: spendForMonth(subs, y, m),
    });
  }
  return points;
}

/** Proyección lineal asumiendo el set activo de hoy se mantiene. */
export function projection(subs: Subscription[], months: number): number {
  return totalMonthlyEquivalent(subs) * months;
}

export interface RankedSub {
  sub: Subscription;
  monthly: number;
}

export function rankedByMonthly(subs: Subscription[]): RankedSub[] {
  return subs
    .filter((s) => s.active)
    .map((s) => {
      // Import circular evitado: cálculo inline simple
      let monthly: number;
      if (s.billingCycle === 'monthly') monthly = s.price;
      else if (s.billingCycle === 'quarterly') monthly = s.price / 3;
      else if (s.billingCycle === 'semiannual') monthly = s.price / 6;
      else if (s.billingCycle === 'annual') monthly = s.price / 12;
      else monthly = (s.price * 30) / (s.customCycleDays && s.customCycleDays > 0 ? s.customCycleDays : 30);
      return { sub: s, monthly };
    })
    .sort((a, b) => b.monthly - a.monthly);
}
