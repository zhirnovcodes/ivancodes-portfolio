import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    // Web pages (docs/site.md) are separate HTML files, opened in an iframe at /pages/<name>/.
    rolldownOptions: { input: { main: 'index.html', about: 'pages/about/index.html' } },
  },
  server: {
    // Plugins are separate deployments, so `npm run dev` shows the released ones.
    // To try a local plugin, add &pluginUrl=http://localhost:<port>/ (dev only, see docs/plugins.md).
    proxy: { '/plugins': { target: 'https://ivancodes.dev', changeOrigin: true } },
  },
});
