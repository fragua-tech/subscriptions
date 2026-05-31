export type BillingCycle = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'custom';

export interface Subscription {
  id: string;
  name: string;
  color: string;
  price: number;
  currency: string;
  startDate: string; // ISO yyyy-mm-dd
  billingCycle: BillingCycle;
  customCycleDays?: number;
  notes?: string;
  category?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  themeMode: ThemeMode;
  currency: string;
  notifyDaysBefore: number; // 0 = desactivado
}
