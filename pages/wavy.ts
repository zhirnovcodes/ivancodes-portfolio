/**
 * "Wavy text" (effect 09 of prismic.io/blog/css-text-animations): splits each `.wavy` element into letters, so the
 * page's CSS can make each one rise in turn (and, with `.rainbow`, run through the colours). Shared by the web pages.
 */
export function makeWavy(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('.wavy')) {
    const text = el.textContent!.trim();
    el.textContent = '';
    // Screen readers get the words whole; the letters are only for the eye.
    const plain = document.createElement('span');
    plain.className = 'sr-only';
    plain.textContent = text;
    el.append(plain);
    let i = 0;
    text.split(' ').forEach((word, w) => {
      if (w > 0) el.append(' ');
      const span = document.createElement('span');
      span.className = 'word';
      span.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const letter = document.createElement('span');
        letter.textContent = ch;
        letter.style.setProperty('--i', String(i++));
        span.append(letter);
      }
      el.append(span);
    });
  }
}
