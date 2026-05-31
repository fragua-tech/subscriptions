import { format, parseISO } from 'date-fns';

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function parseDay(iso: string): Date {
  // Acepta yyyy-MM-dd o ISO completo.
  if (iso.length === 10) return parseISO(iso + 'T00:00:00');
  return parseISO(iso);
}

export function fmtDay(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export function fmtMonthLabel(year: number, month0: number): string {
  // month0 = 0-11
  const d = new Date(year, month0, 1);
  return format(d, 'MMM yy');
}

export function uuid(): string {
  // Suficiente para uso local (no necesitamos cripto-fuerte).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
