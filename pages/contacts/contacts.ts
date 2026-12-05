import { CONTACT_EMAIL, CONTACT_PATH, readContact } from '../../src/contact.ts';
import { makeWavy } from '../wavy.ts';

makeWavy();

const form = document.querySelector('form')!;
const message = form.elements.namedItem('message') as HTMLTextAreaElement;
const email = form.elements.namedItem('email') as HTMLInputElement;
const trap = form.elements.namedItem('website') as HTMLInputElement;
const send = form.querySelector<HTMLButtonElement>('.send')!;
const status = document.querySelector<HTMLElement>('.status')!;

function say(text: string, error = false): void {
  status.textContent = text;
  status.classList.toggle('error', error);
}

for (const field of [message, email]) {
  field.addEventListener('input', () => {
    field.parentElement!.classList.remove('invalid');
    field.removeAttribute('aria-invalid');
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const read = readContact({ message: message.value, email: email.value, website: trap.value });
  if (!read.ok) {
    say(read.error, true);
    const bad = read.error.includes('email') ? email : message;
    bad.parentElement!.classList.add('invalid');
    bad.setAttribute('aria-invalid', 'true');
    bad.focus();
    return;
  }
  send.disabled = true;
  send.textContent = 'Sending...';
  say('');
  try {
    const res = await fetch(CONTACT_PATH, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(read.form),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new Error(body.error ?? `The message could not be sent. Please email me at ${CONTACT_EMAIL}.`);
    message.value = '';
    say('Thank you! I will get back to you soon.');
  } catch (err) {
    const offline = err instanceof TypeError; // fetch itself failed: no connection
    say(offline ? 'No connection. Please try again.' : (err as Error).message, true);
  } finally {
    send.disabled = false;
    send.textContent = 'Send';
  }
});

// The address: a click copies it. Ctrl/Cmd-click, or a browser without a clipboard, still opens the mail app.
const copy = document.querySelector<HTMLAnchorElement>('.copy')!;
copy.textContent = CONTACT_EMAIL;
copy.href = `mailto:${CONTACT_EMAIL}`;
copy.addEventListener('click', async (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !navigator.clipboard) return;
  e.preventDefault();
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    say('Email copied to the clipboard!');
  } catch {
    // Clipboard refused (an old browser or a permission): select the address so a long press or Ctrl+C copies it.
    getSelection()?.selectAllChildren(copy);
    say('Press Ctrl+C to copy the email.');
  }
});
