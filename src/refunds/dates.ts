/** Hora de Paraguay: UTC-3 fijo (en los nombres `Etc/GMT` el signo va invertido). */
export const TIME_ZONE = 'Etc/GMT+3';

export const INSTANT: Intl.DateTimeFormatOptions = {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
};

/** Día de calendario `YYYY-MM-DD` ↔ `Date` local, que es lo que maneja el selector de fechas. */
export function toDate(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export function toDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
