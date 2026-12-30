export const SHARE_PRICE = 2000;
export const FINE_PER_SHARE = 200;
export function monthlyDeadline(year: number, month: number) {
  const weekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return new Date(Date.UTC(year, month - 1, 1 + (5 - weekday + 7) % 7, 13));
}
export function paymentTime(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const date = new Date(`${local}:00+06:00`);
  if (!Number.isFinite(date.getTime())) return null;
  return new Date(date.getTime() + 21600000).toISOString().slice(0, 16) === local ? date : null;
}
export const dhakaNow = () => new Date(Date.now() + 21600000).toISOString().slice(0, 16);
export function lateMonths(year: number, months: number[], paidOn: Date | null) {
  return paidOn ? months.filter(month => paidOn > monthlyDeadline(year, month)) : [];
}
export function paymentStatus(year: number, month: number, paid: boolean, now: number, payment?: { fine: number; paidOn: string } | null): 'paid' | 'upcoming' | 'unpaid' | 'late' | 'latePaid' {
  if (paid) return payment && (payment.fine > 0 || Date.parse(payment.paidOn) > monthlyDeadline(year, month).getTime()) ? 'latePaid' : 'paid';
  const monthStart = Date.UTC(year, month - 1, 1) - 6 * 60 * 60 * 1000;
  if (now < monthStart) return 'upcoming';
  return now > monthlyDeadline(year, month).getTime() ? 'late' : 'unpaid';
}
