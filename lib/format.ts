const at = (date: string) => new Date(`${date}T12:00:00Z`);
const part = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(at(date));

export const longDate = (date: string) => (date ? part(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Date to be announced');
export const shortDate = (date: string) => (date ? part(date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'No date yet');
export const dateParts = (date: string) => (date
  ? { day: part(date, { day: 'numeric' }), month: part(date, { month: 'long' }), year: part(date, { year: 'numeric' }), weekday: part(date, { weekday: 'long' }) }
  : null);

/** "14:30" -> "2:30 PM" */
export function clock(time: string): string {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** Whole days from today to the event; negative once it has passed. */
export function daysUntil(date: string): number | null {
  if (!date) return null;
  const now = new Date();
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}
