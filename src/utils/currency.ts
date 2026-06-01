/** Símbolo por código ISO-4217. Cubre las habituales + varias internacionales. */
export const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€', USD: '$', GBP: '£', JPY: '¥', CNY: '¥',
  CHF: 'CHF', CAD: 'CA$', AUD: 'A$', NZD: 'NZ$',
  MXN: '$', ARS: '$', CLP: '$', COP: '$', UYU: '$',
  PEN: 'S/', BRL: 'R$', BOB: 'Bs', GTQ: 'Q', CRC: '₡', DOP: 'RD$',
  INR: '₹', KRW: '₩', RUB: '₽', TRY: '₺', ZAR: 'R',
  SEK: 'kr', NOK: 'kr', DKK: 'kr', PLN: 'zł', CZK: 'Kč', HUF: 'Ft',
  THB: '฿', IDR: 'Rp', PHP: '₱', VND: '₫', MYR: 'RM', SGD: 'S$',
  HKD: 'HK$', NGN: '₦', ILS: '₪', AED: 'د.إ', SAR: '﷼', UAH: '₴',
};

/** Devuelve el símbolo de una moneda (o el propio código si no se conoce). */
export function currencySymbol(currency = 'EUR'): string {
  const code = (currency || 'EUR').toUpperCase();
  return CURRENCY_SYMBOLS[code] ?? code;
}

/** Formatea un importe con el símbolo de su moneda (p. ej. €25,00 · S/25.00 · CHF 25.00). */
export function fmtMoney(amount: number, currency = 'EUR'): string {
  const sym = currencySymbol(currency);
  let num: string;
  try {
    num = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  } catch {
    num = amount.toFixed(2);
  }
  // Símbolos alfabéticos (CHF, kr, Bs, Ft, RM…) se separan con espacio; los de glifo van pegados.
  const lastChar = sym.slice(-1);
  const spaced = /[A-Za-z]/.test(lastChar);
  return spaced ? `${sym} ${num}` : `${sym}${num}`;
}

export const CURRENCIES = ['EUR', 'USD', 'GBP', 'MXN', 'ARS', 'CLP', 'COP', 'PEN', 'BRL'];
