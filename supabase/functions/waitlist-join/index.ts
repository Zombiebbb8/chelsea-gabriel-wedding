import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { type Lead, ownerEmail, parseLead } from './lead.ts';

const env = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
};

const RESEND_KEY = env('RESEND_API_KEY');
const TURNSTILE_SECRET = env('TURNSTILE_SECRET_KEY');
const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));

const FROM = 'RSVPhub <rsvp@rsvphub.cc>';
const OWNER = 'breezymail20@gmail.com';
const TRY_AGAIN = 'Something went wrong on our side. Please try again in a minute.';

const cors = {
  'Access-Control-Allow-Origin': 'https://rsvphub.cc',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const reply = (status: number, body: { success: boolean; error?: string }): Response =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function isHuman(token: string, ip: string): Promise<boolean> {
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: TURNSTILE_SECRET, response: token, remoteip: ip || undefined }),
  });
  return (await res.json()).success === true;
}

/** The sign-up is already saved, so a failed email is logged and never shown to the visitor. */
async function notifyOwner(lead: Lead): Promise<void> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [OWNER], reply_to: [lead.email], ...ownerEmail(lead) }),
    });
    if (!res.ok) console.error(`Owner email failed: HTTP ${res.status} ${await res.text()}`);
  } catch (error: unknown) {
    console.error('Owner email failed:', error);
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { success: false, error: 'Method not allowed' });

  try {
    const body = await req.json().catch(() => null);
    const parsed = parseLead(body?.record);
    if (!parsed.ok) return reply(400, { success: false, error: parsed.error });

    const token = typeof body?.turnstile_token === 'string' ? body.turnstile_token : '';
    const ip = req.headers.get('cf-connecting-ip') ?? '';
    if (!token || !(await isHuman(token, ip))) {
      return reply(403, { success: false, error: 'The security check did not pass. Please try again.' });
    }

    const { data, error } = await supabase.from('waitlist')
      .upsert(parsed.lead, { onConflict: 'email', ignoreDuplicates: true }).select('id');
    if (error) throw error;

    // Nothing comes back for an address already on the list. The visitor gets the same
    // answer either way, so the form never reveals who has signed up.
    if (data.length > 0) await notifyOwner(parsed.lead);
    return reply(200, { success: true });
  } catch (error: unknown) {
    console.error('waitlist-join failed:', error);
    return reply(500, { success: false, error: TRY_AGAIN });
  }
});
