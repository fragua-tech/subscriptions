import { addDays, addMonths, isAfter, isBefore, isSameDay, startOfDay } from 'date-fns';
import type { Subscription } from '@/domain/types';
import { parseDay } from '@/utils/date';

const CYCLE_MONTHS: Record<Exclude<Subscription['billingCycle'], 'custom'>, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
};

/** Coste mensual equivalente para comparar suscripciones de distinto ciclo. */
export function monthlyCost(sub: Subscription): number {
  if (sub.billingCycle === 'custom') {
    const days = sub.customCycleDays && sub.customCycleDays > 0 ? sub.customCycleDays : 30;
    return (sub.price * 30) / days;
  }
  return sub.price / CYCLE_MONTHS[sub.billingCycle];
}

/** Avanza una fecha un ciclo completo. */
export function addCycle(date: Date, sub: Subscription): Date {
  if (sub.billingCycle === 'custom') {
    const days = sub.customCycleDays && sub.customCycleDays > 0 ? sub.customCycleDays : 30;
    return addDays(date, days);
  }
  return addMonths(date, CYCLE_MONTHS[sub.billingCycle]);
}

/** Próxima fecha de renovación a partir de `from` (inclusive). */
export function nextRenewalDate(sub: Subscription, from: Date = new Date()): Date {
  const fromDay = startOfDay(from);
  let d = startOfDay(parseDay(sub.startDate));
  // Avanzamos hasta llegar a hoy o futuro.
  while (isBefore(d, fromDay) && !isSameDay(d, fromDay)) {
    d = addCycle(d, sub);
  }
  return d;
}

/** Días hasta la próxima renovación (puede ser 0 si es hoy). */
export function daysUntilRenewal(sub: Subscription, from: Date = new Date()): number {
  const next = nextRenewalDate(sub, from);
  const ms = startOfDay(next).getTime() - startOfDay(from).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

/** Lista las fechas de cobro de una suscripción que caen dentro de [from, to]. */
export function chargesInRange(sub: Subscription, from: Date, to: Date): Date[] {
  const out: Date[] = [];
  let d = startOfDay(parseDay(sub.startDate));
  while (isBefore(d, from) && !isSameDay(d, from)) {
    d = addCycle(d, sub);
  }
  while (isBefore(d, to) || isSameDay(d, to)) {
    out.push(d);
    d = addCycle(d, sub);
  }
  return out;
}

/** Suma gastada en un mes concreto (independiente del ciclo). */
export function spendForMonth(subs: Subscription[], year: number, month0: number): number {
  const from = new Date(year, month0, 1);
  const to = new Date(year, month0 + 1, 0); // último día del mes
  let total = 0;
  for (const s of subs) {
    if (!s.active) continue;
    const charges = chargesInRange(s, from, to);
    total += charges.length * s.price;
  }
  return total;
}

/** Coste mensual equivalente total del set activo de hoy. */
export function totalMonthlyEquivalent(subs: Subscription[]): number {
  return subs.filter((s) => s.active).reduce((a, s) => a + monthlyCost(s), 0);
}

export interface UpcomingRenewal {
  sub: Subscription;
  date: Date;
  daysLeft: number;
}

export function upcomingRenewals(subs: Subscription[], windowDays = 60, from: Date = new Date()): UpcomingRenewal[] {
  const limit = addDays(from, windowDays);
  return subs
    .filter((s) => s.active)
    .map<UpcomingRenewal>((s) => {
      const date = nextRenewalDate(s, from);
      return { sub: s, date, daysLeft: daysUntilRenewal(s, from) };
    })
    .filter((r) => !isAfter(r.date, limit))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Próximo cobro del set activo, sin límite de ventana (null si no hay activas). */
export function nextCharge(subs: Subscription[], from: Date = new Date()): UpcomingRenewal | null {
  const charges = subs
    .filter((s) => s.active)
    .map<UpcomingRenewal>((s) => ({
      sub: s,
      date: nextRenewalDate(s, from),
      daysLeft: daysUntilRenewal(s, from),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return charges[0] ?? null;
}
