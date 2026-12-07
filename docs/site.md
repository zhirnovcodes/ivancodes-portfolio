# ivancodes.dev: how the site works

One page: a Windows 95 desktop (solid `#387F81`) with icons. An icon opens a page in a window ("canvas") on top of it.
Only one canvas is open at a time; opening another closes it.

## URL parameters

| Parameter | Values | Missing |
|---|---|---|
| `mobile` | `true` / `false` | Detected: a touch screen with no hover (the same rule as IvanDAW) |
| `page` | A page id, any letter case | The plain desktop; an unknown id does the same |

Opening and closing a page changes `page`, so links can be shared and the browser's Back button works.

## Pages

The list is `src/pages.ts`. The full page list comes on a separate sheet. Desktop icons, in order (`DESKTOP`): About Me,
What I'm Working On, Let's Make Music!, Beatality, Little Physics, Work Experience, CV, My Music, Contact Me.

| id | Type | Content |
|---|---|---|
| `AboutMe` | web page | `pages/about/`. Every link is in `pages/about/links.ts`. Links to pages not built yet (`portfolio`, ...) show the plain desktop for now |
| `MyMusic` | plugin | Ivamp |
| `Contacts` | web page, popup | `pages/contacts/`, icon "Contact Me". A message form, sent as an email by the Worker (`POST /api/contact`, `worker/contact.ts`); a click on the address copies it. Below it, a Telegram link (`@petr_pes`). 324x570 |
| `MyWork` | folder | Icon "What I'm Working On". Two icons: Music (`MyWorkMusic`) and Game Development (`MyWorkGames`) |
| `MyWorkMusic`, `MyWorkGames` | web page | `pages/work/music/`, `pages/work/games/`: one layout (`pages/work/`), from `docs/Design/My Projects`. Project buttons by category (`pages/work/projects.ts`) in a teal strip, left on desktop and on top on mobile (fixed height: long names wrap), beside a white view. A button shows its project in the view: text from the old portfolio, YouTube and Vimeo players, pictures in `pages/work/img/`; the video files play from the old portfolio site (too big for Workers assets). Music's DAW shows Let's Make Music's content (`pages/daw/links.ts`: the same genre buttons and links); its GIF keeps its own size in a wide window. Music Hands' big button opens IvanDAW's `musichands1` preset, Volca Metronome's its own site. Each VST plugin (pictures from `docs/Design/My Projects/Music`): its name, a big button to its IvanDAW preset, a greyed "VST version incoming" button, Let's Make Music's note, a summary, its picture, the full text, then GitHub (Banana Chords, Choco Arpegio) and "More about DAW". V91 Player (Ivamp, in Other) opens `MyMusic`. A link with `page` opens that site page in the site's window (`pages/wire.ts`). Projects with nothing to show yet are disabled. Desktop: a maximize button |
| `WorkExperience` | web page | `pages/work/experience/`, icon "Work Experience". The same layout as `MyWorkGames` (`docs/Design/My Projects/WorkExperience*.svg`), but one list of project buttons with no categories (`EXPERIENCE` in `pages/work/projects.ts`). Content from the old portfolio's projects.html; button pictures cut from `docs/Design/What I worked On`. About Me's "My work experience" opens it |
| `Beatality` | web page | Its own desktop icon. The Music page (`pages/work/music/`) opened on Beatality, the same way as `LittlePhysics` |
| `CV` | web page | `pages/cv/`. The CV's pages as pictures with its links laid over them, so it looks the same on phones, which do not show a PDF inside a page. Below them, buttons with small pixel icons: Download PDF (`public/cv/Ivan-Zhirnov-CV.pdf`) and About Me. `python scripts/make-cv.py <pdf>` (PyMuPDF, Pillow) copies a new CV in and redraws the pictures and `pages/cv/pages.ts` |
| `LittlePhysics` | web page | Its own desktop icon. The Game Development page (`pages/work/games/`) opened on Little Physics: `project` in `src/pages.ts` becomes `?project=little-physics`, and the page selects that button |
| `DAW` | web page, popup | `pages/daw/`, icon "Let's Make Music!". The same 321x460 layout on desktop and mobile. Genre buttons open IvanDAW presets (`https://ivancodes.dev/daw/?preset=<name>`, in `pages/daw/links.ts`) in a new tab; the GIF is About Me's own file |

## Link previews

Titles, descriptions and preview images for Slack, LinkedIn, X and the rest are in `src/meta.ts`
(each page's `description` is in `src/pages.ts`). The build writes them into the HTML; for `/?page=<id>` the Worker
(`worker/index.ts`) swaps in that page's values, because crawlers do not run JavaScript.
Images are 1200x630 PNGs in `public/og/`, drawn by `npm run og` (headless Chrome): run it after adding a page or changing a title.

## Canvas types

All share the frame: grey `#C0C0C0` edges, `#030081` title bar with caption, X at the top right.
On mobile the title bar and X are bigger and the canvas can't be moved.

| | Folder | Web page | Plugin |
|---|---|---|---|
| Content | Icons, each opening another site page (`items` in `src/pages.ts`). White, black captions | HTML page stored in this repo, white background, opened with `?mobile=` | External app, see [plugins.md](plugins.md) |
| Desktop: position | Centred, draggable | Draggable | Centred, draggable |
| Desktop: size | Fixed: the icons' own size | Width and starting height in `src/pages.ts`. A `maximizable` page has a maximize button (or double-click the title bar) that fills the screen; the page then gets the whole width. The visitor drags the bottom edge (16 px deep, with a Win95 size grip in the corner) to change the height, which only changes the scroll area. A `maximizable` page can also be widened by dragging its left or right edge, or the grip's corner for both; never narrower than its `width`. A `popup` page has a fixed size | The plugin's own size |
| Desktop: scroll | None | Vertical only | None |
| Mobile | Shrinks to fit the phone; icons keep their size and re-flow | Fullscreen, vertical scroll. A `popup` page (Contact Me): a centred window of its fixed size, shrunk only if the phone is smaller | Fullscreen |

## Web pages

Each is its own HTML file in `pages/<name>/`, listed in `vite.config.ts` (`rolldownOptions.input`) and served at `/pages/<name>/`.
The site opens it in an iframe with `?mobile=true|false`; the page picks its layout from that flag.
A link to another site page sends `{ type: 'ivancodes:open', page: '<id>' }` to the parent (`src/protocol.ts`), so it
opens in the site's window; everything else opens in a new tab.

## Contact form

`pages/contacts/` posts `{ message, email, website }` to `/api/contact`. The Worker checks it with the same rules as the
page (`src/contact.ts`), allows 5 messages a minute per IP address, and emails it to `CONTACT_EMAIL` with the visitor's
address as Reply-To. `website` is a hidden trap field: when a bot fills it in, nothing is sent. Sending needs Email Routing
on the domain ([cloudflare.md](cloudflare.md), "Contact form"). `npm run dev` has no Worker, so Send shows an error there.

## Icons

Original 32×32 pixel art in VGA colours, drawn by `scripts/make-icons.mjs` (`npm run icons`), which also draws the genre
buttons of Let's Make Music (`pages/daw/img/`).
Shown at 96 px on desktop and 64 px on mobile, so every pixel stays square. No Microsoft icons are copied.

## Design sources

Newest wins: this file and the Figma frames, then IvanDAW's `w95.ts`, then `DESIGN.md`.
`DESIGN.md` is older and differs: teal `#008080`, gradient title bars, several windows at once, a taskbar.
