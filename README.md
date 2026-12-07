# ivancodes.dev

Portfolio site styled as a Windows 95 desktop. Vite and TypeScript, no framework, hosted on Cloudflare.

- [docs/site.md](docs/site.md): pages, URL parameters, window types
- [docs/plugins.md](docs/plugins.md): external plugins, how to set up and release them
- [docs/cloudflare.md](docs/cloudflare.md): hosting setup

| Command | What it does |
|---|---|
| `npm run dev` | Dev server, http://localhost:5173 |
| `npm test` | Unit tests |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run icons` | Redraw the icons in `public/icons/` |
| `npm run og` | Redraw the link-preview images in `public/og/` |
| `python scripts/make-cv.py <pdf>` | Put a new CV on the CV page |

Needs Node 23.6 or newer. A push to `main` deploys.
