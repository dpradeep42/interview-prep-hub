export function todayKey(now = Date.now()): string {
  const date = new Date(now);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function yesterdayKey(now = Date.now()): string {
  const date = new Date(now);
  date.setDate(date.getDate() - 1);
  return todayKey(date.getTime());
}

export function formatDue(ts: number, now = Date.now()): string {
  const delta = ts - now;
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  if (delta <= 0) return 'Due now';
  if (delta < 2 * hour) return 'Due in about an hour';
  if (delta < day) return 'Due later today';
  const days = Math.round(delta / day);
  if (days <= 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
