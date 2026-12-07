# External plugins: contract, setup and release rules

A plugin is a small web app in its own (private) repo, shown in a window of ivancodes.dev.
First plugin: Ivamp, `?page=MyMusic`.

## How it works

```
private plugin repo ── push tag v1.2.3 ──> GitHub Actions ── build, test ──> Cloudflare
                                                                               │
ivancodes.dev/?page=MyMusic ── iframe ──> ivancodes.dev/plugins/ivamp/?mobile=false
```

- Each plugin repo deploys **its own build** to `https://ivancodes.dev/plugins/<name>/`, as its own Cloudflare Worker.
- The site never reads the plugin's repo. It needs no GitHub token, so the repo can be private.
- The site loads the plugin by URL when its window opens, and removes the iframe when it closes.
- Releasing a plugin does not need a site deploy. The next time someone opens the window they get the new version.

A private repo hides the source, not the result: the built JS and every asset (MP3s included) can be downloaded by
anyone who opens the page. Never put secrets or unreleased files in a build.

## Contract

| # | Rule |
|---|---|
| 1 | The plugin is a static site with an `index.html`, served from `/plugins/<name>/`. All its URLs are **relative** (Vite: `base: './'`). |
| 2 | It reads `?mobile=true` / `?mobile=false`. The site always sends one of them; the plugin does not detect the device itself. |
| 3 | It sends its size to the site once it has started (below). Until then the window shows "Loading...". After 15 s without it, an error. |
| 4 | Inside the site (`window.parent !== window`) its page has no margin and no own background on desktop, and does not scroll. |
| 5 | On desktop it is drawn at exactly the size it sent. On mobile it fills the iframe (the whole screen below the title bar) and scrolls inside itself if it must. |
| 6 | It starts no sound before a click or tap. |
| 7 | It can be removed at any moment, without notice. No service workers; anything worth keeping is saved as it changes. |
| 8 | `localStorage` is shared with the whole domain: prefix every key with the plugin's name (`ivamp.volume`). |
| 9 | Links open in a new tab (`target="_blank"`). It never navigates or touches the parent page. |
| 10 | Every file is under 25 MiB (Cloudflare's limit). No `X-Frame-Options: DENY` header. |

### The size message

```js
if (window.parent !== window) {
  window.parent.postMessage({ type: 'ivancodes:size', width: 424, height: 742 }, '*');
}
```

- CSS pixels, without the window frame. The site adds the frame.
- Send the plugin's **designed** size, not a measured one: the iframe only gets its size after this message.
- Send it again if the size changes.
- Send it in mobile mode too. The size is ignored there, but the message says "ready".

### The active message

Several windows can be open at once on desktop (only the top one is in the URL). The site tells the plugin
whether its window is the top one:

```js
addEventListener('message', (e) => {
  if (e.source !== window.parent || e.data?.type !== 'ivancodes:active') return;
  setVisualsRunning(e.data.active === true); // false: another window covers this one
});
```

- Sent after the site gets the size message, and again on every change. Until then, assume `true`.
- Pause only what matters while it is seen (visuals), as when the browser is in the background. Music keeps playing.
- Optional: a plugin that ignores it still works.

### What the site does

| | Desktop | Mobile |
|---|---|---|
| Window | Centred, dragged by its title bar, not resizable | Fullscreen, fixed |
| Size | The plugin's size. If the screen is too small, the plugin is scaled down to fit | The screen |
| Scrolling | None | Only inside the plugin |

Closing removes the iframe. The browser then destroys its page: audio, workers, WebGL and memory.

## Set up a new plugin

Example name: `myplugin` (lowercase, the same everywhere).

**In the plugin repo**

1. Follow the contract above. `package.json` has `"name": "myplugin"`, a `build` script that writes `dist/`, and a `test` script.
2. Copy these files from Ivamp (they are in [ivamp-plugin.patch](ivamp-plugin.patch)):
   - `scripts/stage-deploy.mjs`: puts `dist/` under `deploy/plugins/<name>/` and prefixes the paths in `_headers`. No changes needed.
   - `.github/workflows/release.yml`: no changes needed.
   - `wrangler.jsonc`: change `name` to `plugin-myplugin` and the route to `ivancodes.dev/plugins/myplugin/*`.
3. Add `deploy/` to `.gitignore`.
4. Add the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` ([cloudflare.md](cloudflare.md)).
5. Release it (below).

**In this repo**

6. Draw an icon in `scripts/make-icons.mjs` and run `npm run icons`.
7. Add the page to `PAGES` in `src/pages.ts`, and its id to `DESKTOP` if it gets a desktop icon.
8. Push to `main`.

## Release rules

1. Only a tag `vX.Y.Z` on `main` releases. A push to `main` alone changes nothing on the site.
2. The tag equals `version` in `package.json`. The workflow checks this, and that the commit is on `main`.
3. Versions: **patch** = fix; **minor** = new feature or changed size; **major** = the contract with the site changed. For a major, update and deploy the site first so it accepts both.
4. Tests and build must pass, or nothing is deployed.
5. Before tagging, try the plugin in the site on desktop and mobile (next section).
6. Never move or reuse a tag. Fix forward with a new patch.
7. One plugin deploys only its own `/plugins/<name>/` route. Never `ivancodes.dev/*`, `/daw` or another plugin.
8. Files cached as `immutable` need a new name or `?v=<hash>` when they change. `index.html` is never cached that way.

To release, from a clean and tested `main`:

```
npm version patch        # or minor / major: edits package.json, commits, tags
git push --follow-tags
```

Then check the Actions run, and open the page on ivancodes.dev on a computer and a phone.

**Rollback:** Cloudflare dashboard → Workers & Pages → `plugin-<name>` → Deployments → roll back to the previous version.
Then release a fixed patch.

## Try a local plugin in the site

```
# plugin repo
npm run dev -- --port 5290 --strictPort
# this repo
npm run dev -- --port 5291 --strictPort
```

Open `http://localhost:5291/?page=MyMusic&pluginUrl=http://localhost:5290/`, then the same with `&mobile=true`.
`pluginUrl` works only on the dev server and is not in the production build.
Without it, `npm run dev` shows the plugin released on ivancodes.dev.

## Ivamp: first release

[ivamp-plugin.patch](ivamp-plugin.patch) makes Ivamp a plugin: size message, page style inside the window, deploy files.

```
cd C:\Work\Ivamp
git apply ..\ivancode_portfolio_2_0\docs\ivamp-plugin.patch
git add -A
git commit -m "Release as an ivancodes.dev plugin"
npm version minor
git push --follow-tags
```

Add the two secrets to the Ivamp repo before the push. `v0.1.0` is already taken, so this releases `v0.2.0`.

`docs/IVAMP.md` §10 in the Ivamp repo describes another way (bundling the player into the portfolio). This document replaces it.
Its concern was cross-origin workers; here the plugin is on the same domain and loads its own files.
