/**
 * Runs only for `/` (wrangler.jsonc, run_worker_first); every other path is a plain static asset.
 * Link-preview crawlers do not run JavaScript, so for `/?page=<id>` this swaps the values of the tags the build wrote
 * into index.html (src/meta.ts) for that page's. Without a known page it returns the asset untouched.
 */
import { metaTags, pageMeta } from '../src/meta.ts';
import { findPage } from '../src/pages.ts';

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
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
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
