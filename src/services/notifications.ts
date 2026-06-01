import * as Notifications from 'expo-notifications';
import { addDays, isAfter, startOfDay } from 'date-fns';
import type { Subscription } from '@/domain/types';
import { nextRenewalDate } from './calculations';
import { fmtMoney } from '@/utils/currency';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Cancela y vuelve a programar avisos para todas las suscripciones activas. */
export async function rescheduleAll(subs: Subscription[], daysBefore: number): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (daysBefore <= 0) return;
  const ok = await ensurePermission();
  if (!ok) return;

  const now = new Date();
  for (const s of subs) {
    if (!s.active) continue;
    const next = nextRenewalDate(s, now);
    const fireAt = startOfDay(addDays(next, -daysBefore));
    // 9:00 local del día
    fireAt.setHours(9, 0, 0, 0);
    if (!isAfter(fireAt, now)) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Renueva ${s.name}`,
        body: `${fmtMoney(s.price, s.currency)} en ${daysBefore} día${daysBefore === 1 ? '' : 's'}`,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireAt },
    });
  }
}
