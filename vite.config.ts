import { defineConfig, type Plugin } from 'vite';
import { HOME_META, headHtml, pageMeta, type Meta } from './src/meta.ts';
import { PAGES } from './src/pages.ts';

const HEAD_META = /<!-- head-meta:[^>]*-->/;

/** Writes each HTML file's <title>, canonical and link-preview tags (src/meta.ts) in place of its head-meta comment. */
function headMeta(): Plugin {
  return {
    name: 'head-meta',
    transformIndexHtml(html, ctx) {
      let meta: Meta | undefined;
      if (ctx.path === '/index.html') meta = HOME_META;
      else {
        const page = PAGES.find((p) => p.kind === 'web' && `${p.url}index.html` === ctx.path);
        if (page) meta = pageMeta(page);
      }
      if (!meta || !HEAD_META.test(html)) throw new Error(`head-meta: no page or no head-meta comment for ${ctx.path}`);
      return html.replace(HEAD_META, headHtml(meta));
    },
  };
}

export default defineConfig({
  plugins: [headMeta()],
  build: {
    target: 'es2022',
    // Web pages (docs/site.md) are separate HTML files, opened in an iframe at /pages/<name>/.
    rolldownOptions: {
      input: {
        main: 'index.html',
        about: 'pages/about/index.html',
        contacts: 'pages/contacts/index.html',
        daw: 'pages/daw/index.html',
        workMusic: 'pages/work/music/index.html',
        workGames: 'pages/work/games/index.html',
        workExperience: 'pages/work/experience/index.html',
        cv: 'pages/cv/index.html',
      },
    },
  },
  server: {
    // Plugins are separate deployments, so `npm run dev` shows the released ones.
    // To try a local plugin, add &pluginUrl=http://localhost:<port>/ (dev only, see docs/plugins.md).
    proxy: { '/plugins': { target: 'https://ivancodes.dev', changeOrigin: true } },
  },
});
