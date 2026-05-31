import { monthlySeries, projection, rankedByMonthly } from '../src/services/projection';
import type { Subscription } from '../src/domain/types';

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

describe('projection', () => {
  it('multiplica equivalente mensual por meses', () => {
    const subs = [sub({ price: 10 }), sub({ id: 'b', price: 120, billingCycle: 'annual' })];
    expect(projection(subs, 6)).toBeCloseTo(120); // (10 + 10) * 6
  });
});

describe('monthlySeries', () => {
  it('produce monthsBack + 1 + monthsAhead puntos', () => {
    const s = monthlySeries([], 11, 0, new Date('2026-05-15'));
    expect(s.length).toBe(12);
  });
});

describe('rankedByMonthly', () => {
  it('ordena descendentemente por gasto mensual equivalente', () => {
    const subs = [
      sub({ id: 'a', price: 5 }),
      sub({ id: 'b', price: 120, billingCycle: 'annual' }), // 10/mes
      sub({ id: 'c', price: 1, active: false }),
    ];
    const r = rankedByMonthly(subs);
    expect(r.map((x) => x.sub.id)).toEqual(['b', 'a']);
  });
});
