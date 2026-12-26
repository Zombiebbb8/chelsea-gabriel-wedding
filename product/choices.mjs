/** Must match EVENT_TYPES in supabase/functions/waitlist-join/lead.ts; a test compares them. */
export const EVENT_TYPES = {
  wedding: 'Wedding',
  engagement: 'Engagement or introduction',
  birthday: 'Birthday',
  naming: 'Naming ceremony or baby shower',
  other: 'Something else',
};

/** The designs people can ask for. Also listed in waitlist-join/lead.ts and the waitlist table. */
export const DESIGN_CHOICES = { envelope: 'Envelope', owambe: 'Owambe', garden: 'Garden', editorial: 'Editorial', boarding: 'Boarding Pass' };
