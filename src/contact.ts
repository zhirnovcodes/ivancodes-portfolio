/**
 * The Contact Me form (pages/contacts/): what the page sends to `POST /api/contact` and how the Worker checks it
 * (worker/contact.ts). Shared, so both sides apply the same limits.
 */

/** Where messages go, and the address shown on the page. */
export const CONTACT_EMAIL = 'ivanzhirnov170991@gmail.com';
export const CONTACT_PATH = '/api/contact';
export const MAX_MESSAGE = 5000;
export const MAX_EMAIL = 254;

export interface ContactRequest {
  message: string;
  email: string;
  /** A field people never see. Bots fill it in; the Worker then pretends to send and drops the message. */
  website?: string;
}

/** One address, no spaces, line breaks or characters that could end a mail header. */
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export const isEmail = (s: string): boolean => s.length <= MAX_EMAIL && EMAIL.test(s);

/** The form, trimmed and checked, or the error to show the visitor. */
export function readContact(data: unknown): { ok: true; form: ContactRequest } | { ok: false; error: string } {
  if (typeof data !== 'object' || data === null) return { ok: false, error: 'Something went wrong. Please try again.' };
  const d = data as Record<string, unknown>;
  const message = typeof d.message === 'string' ? d.message.trim() : '';
  const email = typeof d.email === 'string' ? d.email.trim() : '';
  const website = typeof d.website === 'string' ? d.website.trim() : '';
  if (!message) return { ok: false, error: 'Please write a message.' };
  if (message.length > MAX_MESSAGE) return { ok: false, error: `Please keep it under ${MAX_MESSAGE} characters.` };
  if (!isEmail(email)) return { ok: false, error: 'Please enter your email, so I can write back.' };
  return { ok: true, form: { message, email, website } };
}
