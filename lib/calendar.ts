import type { TemplateConfig } from '@/lib/types';

type Event = TemplateConfig['content'];

/** The same event for the calendars people actually use. The file opens in Apple Calendar and most others. */
export function calendarLinks(event: Event) {
  const { title, hosts, eventDate, eventTime, venue, address } = event;
  const next = new Date(Date.parse(`${eventDate}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const plain = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
  const stamp = (date: string, time: string) => `${date.replaceAll('-', '')}T${time.replace(':', '')}00`;
  const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitely//Invitation//EN', 'BEGIN:VEVENT', `UID:${eventDate}-${encodeURIComponent(hosts)}@invitely`, `DTSTAMP:${stamp(eventDate, '00:00')}Z`,
    ...(eventTime ? [`DTSTART:${stamp(eventDate, eventTime)}`, `DTEND:${stamp(eventDate, '23:59')}`] : [`DTSTART;VALUE=DATE:${eventDate.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${next.replaceAll('-', '')}`]),
    `SUMMARY:${plain(`${title} ${hosts}`)}`, `LOCATION:${plain([venue, address].filter(Boolean).join(', '))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const outlook = new URLSearchParams({ path: '/calendar/action/compose', rru: 'addevent', subject: `${title} ${hosts}`, startdt: eventTime ? `${eventDate}T${eventTime}:00` : eventDate, enddt: eventTime ? `${eventDate}T23:59:00` : next, ...(eventTime ? {} : { allday: 'true' }), location: `${venue}, ${address}` });
  return { google: calendarLink(event), outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${outlook}`, file: `data:text/calendar;charset=utf-8,${encodeURIComponent(file)}` };
}

/** Opens Google Calendar with the event filled in. */
export function calendarLink({ title, hosts, eventDate, eventTime, venue, address }: Event): string {
  const day = eventDate.replaceAll('-', '');
  const next = new Date(Date.parse(`${eventDate}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10).replaceAll('-', '');
  const start = eventTime.replace(':', '');
  // Without a stated end time, a timed event runs to the end of its day.
  const dates = eventTime ? `${day}T${start}00/${day}T235900` : `${day}/${next}`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: `${title} ${hosts}`, dates, location: `${venue}, ${address}` })}`;
}
