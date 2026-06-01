import { format } from 'date-fns';
import {
  monthlyCost,
  nextRenewalDate,
  daysUntilRenewal,
  chargesInRange,
  spendForMonth,
  totalMonthlyEquivalent,
  upcomingRenewals,
  nextCharge,
} from '../src/services/calculations';
import type { Subscription } from '../src/domain/types';

const day = (d: Date) => format(d, 'yyyy-MM-dd');

function sub(over: Partial<Subscription> = {}): Subscription {
  return {
    id: 'a',
    name: 'Test',
    color: '#000',
    price: 10,
    currency: 'EUR',
    startDate: '2026-01-15',
    billingCycle: 'monthly',
    active: true,
    createdAt: '2026-01-15',
    updatedAt: '2026-01-15',
    ...over,
  };
}

describe('monthlyCost', () => {
  it('mensual = precio', () => {
    expect(monthlyCost(sub({ price: 9.99 }))).toBeCloseTo(9.99);
  });
  it('trimestral divide por 3', () => {
    expect(monthlyCost(sub({ price: 30, billingCycle: 'quarterly' }))).toBeCloseTo(10);
  });
  it('anual divide por 12', () => {
    expect(monthlyCost(sub({ price: 120, billingCycle: 'annual' }))).toBeCloseTo(10);
  });
  it('custom usa días', () => {
    expect(monthlyCost(sub({ price: 14, billingCycle: 'custom', customCycleDays: 28 }))).toBeCloseTo(15);
  });
});

describe('nextRenewalDate', () => {
  it('si startDate es futuro, devuelve startDate', () => {
    const s = sub({ startDate: '2030-01-15' });
    const d = nextRenewalDate(s, new Date('2026-05-01'));
    expect(day(d)).toBe('2030-01-15');
  });
  it('mensual: avanza hasta la próxima ocurrencia', () => {
    const s = sub({ startDate: '2026-01-15', billingCycle: 'monthly' });
    const d = nextRenewalDate(s, new Date('2026-05-20'));
    expect(day(d)).toBe('2026-06-15');
  });
  it('anual: avanza años', () => {
    const s = sub({ startDate: '2024-03-10', billingCycle: 'annual' });
    const d = nextRenewalDate(s, new Date('2026-05-24'));
    expect(day(d)).toBe('2027-03-10');
  });
});

describe('daysUntilRenewal', () => {
  it('cuenta días enteros', () => {
    const s = sub({ startDate: '2026-05-25', billingCycle: 'monthly' });
    expect(daysUntilRenewal(s, new Date('2026-05-24T10:00:00'))).toBe(1);
  });
});

describe('chargesInRange / spendForMonth', () => {
  it('cuenta exactamente los cobros del mes', () => {
    const s = sub({ price: 10, startDate: '2026-01-05', billingCycle: 'monthly' });
    expect(spendForMonth([s], 2026, 4)).toBe(10); // mayo
  });
  it('anual: solo en el mes de cobro', () => {
    const s = sub({ price: 120, startDate: '2026-03-10', billingCycle: 'annual' });
    expect(spendForMonth([s], 2026, 2)).toBe(120);
    expect(spendForMonth([s], 2026, 3)).toBe(0);
    expect(spendForMonth([s], 2027, 2)).toBe(120);
  });
  it('ignora suscripciones inactivas', () => {
    const s = sub({ active: false });
    expect(spendForMonth([s], 2026, 4)).toBe(0);
  });
  it('custom 28 días puede caer dos veces en un mes', () => {
    const s = sub({ price: 5, startDate: '2026-05-01', billingCycle: 'custom', customCycleDays: 28 });
    const charges = chargesInRange(s, new Date('2026-05-01'), new Date('2026-05-31'));
    expect(charges.length).toBe(2);
  });
});

describe('totalMonthlyEquivalent', () => {
  it('suma todos los equivalentes mensuales activos', () => {
    const subs = [
      sub({ id: '1', price: 10, billingCycle: 'monthly' }),
      sub({ id: '2', price: 120, billingCycle: 'annual' }),
      sub({ id: '3', price: 99, active: false }),
    ];
    expect(totalMonthlyEquivalent(subs)).toBeCloseTo(20);
  });
});

describe('upcomingRenewals', () => {
  it('ordena por fecha y filtra por ventana', () => {
    const subs = [
      sub({ id: '1', startDate: '2026-06-10' }),
      sub({ id: '2', startDate: '2026-05-25' }),
      sub({ id: '3', startDate: '2026-12-01' }),
    ];
    const list = upcomingRenewals(subs, 30, new Date('2026-05-24'));
    expect(list.map((r) => r.sub.id)).toEqual(['2', '1']);
  });
});

describe('nextCharge', () => {
  it('devuelve el cobro más próximo aunque caiga fuera de la ventana de 60 días', () => {
    const s = sub({ id: 'q', price: 25, startDate: '2026-05-24', billingCycle: 'quarterly' });
    const from = new Date('2026-05-31');
    expect(upcomingRenewals([s], 60, from)).toHaveLength(0); // renueva en agosto, fuera de ventana
    const next = nextCharge([s], from);
    expect(next).not.toBeNull();
    expect(day(next!.date)).toBe('2026-08-24');
  });
  it('ignora inactivas y devuelve null si no hay activas', () => {
    expect(nextCharge([sub({ active: false })], new Date('2026-05-31'))).toBeNull();
  });
  it('elige la suscripción que renueva antes', () => {
    const subs = [
      sub({ id: 'late', startDate: '2026-12-01' }),
      sub({ id: 'soon', startDate: '2026-06-02' }),
    ];
    expect(nextCharge(subs, new Date('2026-05-31'))!.sub.id).toBe('soon');
  });
});
