const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "just now", "3 hours ago", "yesterday", "3 days ago" */
export function formatWhen(iso: string): string {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (minutes > -1) return 'just now';
  if (minutes > -60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, 'hour');
  return relative.format(Math.round(hours / 24), 'day');
}

const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

export function formatMoney(amount: number): string {
  return money.format(amount);
}
