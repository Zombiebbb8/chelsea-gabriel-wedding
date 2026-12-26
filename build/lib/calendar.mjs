const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
const icsText = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

export function calendar({ event, place, url, slug }) {
  const host = new URL(url).host;
  const details = `${event.calendarNote ?? ''}\n\n${url}`.trim();
  const start = stamp(event.start);
  const end = stamp(event.end);

  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${host}//EN`, 'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${slug}@${host}`, `DTSTAMP:${start}`,
    `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(details)}`, `LOCATION:${icsText(place)}`, `URL:${url}`,
    'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');

  const query = (o) => new URLSearchParams(o).toString();
  return {
    ics,
    apple: `${url.replace(/^https/, 'webcal')}/event.ics`,
    google: `https://calendar.google.com/calendar/render?${query({
      action: 'TEMPLATE', text: event.title, dates: `${start}/${end}`, details, location: place,
    })}`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${query({
      path: '/calendar/action/compose', rru: 'addevent', subject: event.title,
      startdt: new Date(event.start).toISOString(), enddt: new Date(event.end).toISOString(),
      body: details, location: place,
    })}`,
  };
}
