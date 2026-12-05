/**
 * Runs only for `/` and `/api/*` (wrangler.jsonc, run_worker_first); every other path is a plain static asset.
 * `/api/contact` sends the Contact Me form as an email (worker/contact.ts).
 * Link-preview crawlers do not run JavaScript, so for `/?page=<id>` this swaps the values of the tags the build wrote
 * into index.html (src/meta.ts) for that page's. Without a known page it returns the asset untouched.
 */
import { EmailMessage } from 'cloudflare:email';
import { CONTACT_PATH } from '../src/contact.ts';
import { metaTags, pageMeta } from '../src/meta.ts';
import { findPage } from '../src/pages.ts';
import { handleContact } from './contact.ts';

// The few Workers runtime types used here (the project's types are the browser's).
interface Element {
  setAttribute(name: string, value: string): void;
  setInnerContent(content: string): void;
}
declare class HTMLRewriter {
  on(selector: string, handlers: { element(e: Element): void }): HTMLRewriter;
  transform(response: Response): Response;
}
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Email Routing; may only send to the verified CONTACT_EMAIL (wrangler.jsonc). */
  CONTACT_EMAIL: { send(message: EmailMessage): Promise<void> };
  CONTACT_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === CONTACT_PATH) {
      return handleContact(request, {
        send: (from, to, raw) => env.CONTACT_EMAIL.send(new EmailMessage(from, to, raw)),
        allow: async (key) => (await env.CONTACT_LIMIT.limit({ key })).success,
      });
    }
    if (path.startsWith('/api/')) return new Response('Not found', { status: 404 });

    const asset = await env.ASSETS.fetch(request);
    const page = findPage(new URL(request.url).searchParams.get('page'));
    if (!page || !asset.ok || !asset.headers.get('content-type')?.includes('text/html')) return asset;

    // Values come from src/meta.ts and hold no quotes or angle brackets (tests/site.test.ts).
    const m = pageMeta(page);
    let rewriter = new HTMLRewriter()
      .on('title', { element: (e) => e.setInnerContent(m.documentTitle) })
      .on('link[rel="canonical"]', { element: (e) => e.setAttribute('href', m.url) });
    for (const t of metaTags(m)) {
      rewriter = rewriter.on(`meta[${t.attr}="${t.key}"]`, { element: (e) => e.setAttribute('content', t.value) });
    }
    const out = rewriter.transform(asset);
    // The body differs from the asset's, so its ETag no longer describes it.
    const res = new Response(out.body, out);
    res.headers.delete('etag');
    return res;
  },
};
