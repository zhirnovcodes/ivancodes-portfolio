/**
 * Link previews (Open Graph / Twitter cards): one place for every page's title, description and image.
 * Built into the HTML by vite.config.ts; for `/?page=<id>` the Worker (worker/index.ts) swaps the values at request time,
 * because link-preview crawlers do not run JavaScript.
 */
import type { Page } from './pages.ts';

export const SITE_NAME = 'ivancodes.dev';
export const ORIGIN = 'https://ivancodes.dev';

export interface Meta {
  /** og:title: the page's own title, without the site name. */
  title: string;
  /** <title>: the same as the browser tab. */
  documentTitle: string;
  description: string;
  /** Absolute canonical URL. */
  url: string;
  /** Absolute URL of a 1200x630 PNG made by `npm run og`. */
  image: string;
  imageAlt: string;
}

const card = (name: string): string => `${ORIGIN}/og/${name}.png`;
const alt = (title: string): string => `${title}, in white pixel letters on the teal ivancodes.dev desktop.`;

export const HOME_META: Meta = {
  title: SITE_NAME,
  documentTitle: SITE_NAME,
  description:
    'Tech Lead portfolio of Ivan: 10 years in Software Engineering, 8 years in Game Development. Electronic music producer.',
  url: `${ORIGIN}/`,
  image: card('home'),
  imageAlt: alt(SITE_NAME),
};

export function pageMeta(page: Page): Meta {
  return {
    title: page.title,
    documentTitle: `${page.title} - ${SITE_NAME}`,
    description: page.description,
    url: `${ORIGIN}/?page=${page.id}`,
    image: card(page.id.toLowerCase()),
    imageAlt: alt(page.title),
  };
}

export interface MetaTag {
  attr: 'name' | 'property';
  key: string;
  value: string;
}

/** Every <meta> tag of a page, in order. og:* use `property`, twitter:* and description use `name`. */
export function metaTags(m: Meta): MetaTag[] {
  const og = (key: string, value: string): MetaTag => ({ attr: 'property', key: `og:${key}`, value });
  const tw = (key: string, value: string): MetaTag => ({ attr: 'name', key: `twitter:${key}`, value });
  return [
    { attr: 'name', key: 'description', value: m.description },
    og('type', 'website'),
    og('site_name', SITE_NAME),
    og('title', m.title),
    og('description', m.description),
    og('url', m.url),
    og('image', m.image),
    og('image:type', 'image/png'),
    og('image:width', '1200'),
    og('image:height', '630'),
    og('image:alt', m.imageAlt),
    tw('card', 'summary_large_image'),
    tw('title', m.title),
    tw('description', m.description),
    tw('image', m.image),
    tw('image:alt', m.imageAlt),
  ];
}

const escape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** <title>, canonical link and meta tags as HTML, for the build. */
export function headHtml(m: Meta): string {
  return [
    `<title>${escape(m.documentTitle)}</title>`,
    `<link rel="canonical" href="${escape(m.url)}" />`,
    ...metaTags(m).map((t) => `<meta ${t.attr}="${t.key}" content="${escape(t.value)}" />`),
  ].join('\n    ');
}
