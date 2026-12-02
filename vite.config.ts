import { defineConfig } from 'vite';

export default defineConfig({
  build: { target: 'es2022' },
  server: {
    // Plugins are separate deployments, so `npm run dev` shows the released ones.
    // To try a local plugin, add &pluginUrl=http://localhost:<port>/ (dev only, see docs/plugins.md).
    proxy: { '/plugins': { target: 'https://ivancodes.dev', changeOrigin: true } },
  },
});
