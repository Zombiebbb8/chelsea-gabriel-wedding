export const EVENT_TYPES = {
  wedding: 'Wedding',
  engagement: 'Engagement or introduction',
  birthday: 'Birthday',
  naming: 'Naming ceremony or baby shower',
  other: 'Something else',
} as const;

export const DESIGNS = { envelope: 'Envelope', owambe: 'Owambe', garden: 'Garden', editorial: 'Editorial', boarding: 'Boarding Pass' } as const;

/** Who sets the invitation up, and what they would like to pay in. */
export const SERVICES = { done_for_you: 'Make it for me', self_service: "I'll make it myself" } as const;
export const CURRENCIES = { naira: 'Nigerian naira', other: 'Another currency' } as const;

export type ServiceId = keyof typeof SERVICES;
export type CurrencyId = keyof typeof CURRENCIES;
export type DesignId = keyof typeof DESIGNS;
export type EventType = keyof typeof EVENT_TYPES;

export interface Lead {
  name: string;
  email: string;
  event_type: EventType;
  event_date: string | null;
  design: DesignId | null;
  service: ServiceId | null;
  pay_in: CurrencyId | null;
  source: string | null;
}

export type ParsedLead = { ok: true; lead: Lead } | { ok: false; error: string };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const SOURCE = /^[a-z0-9-]{1,40}$/;

const text = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Everything here comes from a public form, so nothing is trusted until it has passed through. */
export function parseLead(input: unknown): ParsedLead {
  const record = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const name = text(record.name);
  const email = text(record.email).toLowerCase();
  const eventType = text(record.event_type);
  const eventDate = text(record.event_date);
  const design = text(record.design);
  const service = text(record.service);
  const payIn = text(record.pay_in);
  const source = text(record.source);

  if (!name || name.length > 120) return { ok: false, error: 'Please enter your name.' };
  if (email.length > 254 || !EMAIL.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (!Object.hasOwn(EVENT_TYPES, eventType)) return { ok: false, error: 'Please choose the type of event.' };
  if (design && !Object.hasOwn(DESIGNS, design)) return { ok: false, error: 'Please choose one of the designs.' };
  if (service && !Object.hasOwn(SERVICES, service)) return { ok: false, error: 'Please choose who should set it up.' };
  if (payIn && !Object.hasOwn(CURRENCIES, payIn)) return { ok: false, error: 'Please choose what you would like to pay in.' };
  if (eventDate && !isRealDate(eventDate)) return { ok: false, error: 'Please check the event date.' };

  return {
    ok: true,
    lead: {
      name, email,
      event_type: eventType as EventType,
      event_date: eventDate || null,
      design: design ? design as DesignId : null,
      service: service ? service as ServiceId : null,
      pay_in: payIn ? payIn as CurrencyId : null,
      source: SOURCE.test(source) ? source : null,
    },
  };
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value: string): string => value.replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** The note sent to the owner. Replying to it answers the person who signed up. */
export function ownerEmail(lead: Lead): { subject: string; html: string } {
  const rows: [string, string][] = [
    ['Name', lead.name],
    ['Email', lead.email],
    ['Event', EVENT_TYPES[lead.event_type]],
    ['Date', lead.event_date ?? 'Not sure yet'],
    ['Design', lead.design ? DESIGNS[lead.design] : 'Not sure yet'],
    ['Set up by', lead.service ? SERVICES[lead.service] : 'Not sure yet'],
    ['Pay in', lead.pay_in ? CURRENCIES[lead.pay_in] : 'Not sure yet'],
    ['Came from', lead.source ?? 'Opened the page directly'],
  ];
  const cell = 'padding:10px 14px;border-bottom:1px solid #dfeadb;text-align:left';
  const table = rows.map(([label, value]) =>
    `<tr><th style="${cell};width:110px;font-weight:600;color:#4b6355">${label}</th><td style="${cell}">${esc(value)}</td></tr>`).join('');
  return {
    subject: `New RSVPhub sign-up: ${lead.name}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#10281b">
  <h1 style="font-size:20px;color:#0b5d33">Someone wants their own invitation</h1>
  <table style="border-collapse:collapse;width:100%;font-size:15px">${table}</table>
  <p style="font-size:14px;color:#4b6355">Reply to this email to write to them directly.</p>
</div>`,
  };
}
