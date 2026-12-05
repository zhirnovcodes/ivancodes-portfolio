/**
 * `POST /api/contact`: the Contact Me form (pages/contacts/) becomes an email to CONTACT_EMAIL, sent through
 * Cloudflare Email Routing (docs/cloudflare.md, "Contact form"). The visitor's address is the Reply-To.
 * No Workers runtime imports here, so the tests can run it.
 */
import { CONTACT_EMAIL, readContact, type ContactRequest } from '../src/contact.ts';
import { ORIGIN, SITE_NAME } from '../src/meta.ts';

/** Must be on ivancodes.dev, whose Email Routing is on. */
export const FROM = 'contact@ivancodes.dev';

export interface ContactEnv {
  /** Sends one raw email (the `cloudflare:email` EmailMessage, wrapped by worker/index.ts). */
  send(from: string, to: string, raw: string): Promise<void>;
  /** False when this visitor has sent too many messages lately. */
  allow(key: string): Promise<boolean>;
}

const json = (status: number, body: object): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

/** Base64 of the UTF-8 bytes, in lines of 76 (RFC 2045). */
function base64(text: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/.{76}(?=.)/g, '$&\r\n');
}

/** A plain-text email. `form.email` was checked by readContact, so it cannot break a header. */
export function buildEmail(form: ContactRequest, now: Date, id: string): string {
  const subject = `Message from ${form.email} via ${SITE_NAME}`;
  const body = `${form.message}\n\n-- \nSent from the Contact Me form on ${ORIGIN}/?page=Contacts\nReply to: ${form.email}\n`;
  return [
    `From: ${SITE_NAME} <${FROM}>`,
    `To: <${CONTACT_EMAIL}>`,
    `Reply-To: <${form.email}>`,
    `Subject: =?UTF-8?B?${base64(subject).replace(/\r\n/g, '')}?=`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: <${id}@ivancodes.dev>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(body.replace(/\r?\n/g, '\r\n')),
    '',
  ].join('\r\n');
}

export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'Use POST.' });
  // Only the site's own page may send: other sites cannot post through a visitor's browser.
  const origin = request.headers.get('origin');
  if (origin !== ORIGIN) return json(403, { error: 'Something went wrong. Please try again.' });
  if (!(await env.allow(request.headers.get('cf-connecting-ip') ?? 'unknown'))) {
    return json(429, { error: 'Too many messages. Please try again in a minute.' });
  }

  let data: unknown;
  try {
    data = await request.json();
  } catch {
    data = null;
  }
  const read = readContact(data);
  if (!read.ok) return json(400, { error: read.error });
  // A bot filled in the hidden field: look successful, send nothing.
  if (read.form.website) return json(200, { ok: true });

  try {
    await env.send(FROM, CONTACT_EMAIL, buildEmail(read.form, new Date(), crypto.randomUUID()));
  } catch (e) {
    console.error('contact: send failed', e);
    return json(502, { error: `The message could not be sent. Please email me at ${CONTACT_EMAIL}.` });
  }
  return json(200, { ok: true });
}
