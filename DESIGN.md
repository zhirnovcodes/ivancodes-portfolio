# DESIGN.md — Portfolio 2.0 ("Win95 desktop")

Audience: implementing agents. This is the single source of truth for visual design.
If code and this doc disagree, this doc wins until it is updated.

---

## 1. Concept

The portfolio **is a desktop OS**. The visitor boots into a Windows‑95‑style desktop;
every section of the portfolio is a program, file or dialog on that desktop.

Two moods, both taken from the reference images:

| Mood | Where | Feel |
|---|---|---|
| **Clean 95** (default) | All content windows, text, forms | Faithful grey bevelled UI, crisp, readable, 1px precision |
| **Glitch 95** (accent) | Hero/boot, 404, easter eggs, transitions | Cascading error dialogs, dithered landscape wallpaper, iridescent CD, ominous "virus" popups, BSOD |

Rule of thumb: **content = Clean 95, decoration = Glitch 95.** Never make the visitor fight
the glitch to read a project description.

### Section → metaphor map

| Portfolio section | OS metaphor | Window type |
|---|---|---|
| Home / hero | Desktop + boot sequence + "Welcome" dialog | Desktop |
| About | `about_me.txt` opened in Notepad | Notepad window |
| Projects (list) | `My Projects` folder in Explorer (icon view / details view) | Explorer window |
| Project detail | Document/viewer window, image gallery inside | Viewer window |
| Skills | Control Panel (each skill group = applet icon) or Properties dialog with tabs | Control Panel / tabbed dialog |
| Experience / CV | `resume.doc` in WordPad-like viewer + "Download" button | Document window |
| Contact | "New Message" mail compose window | Form window |
| Socials / links | Desktop shortcuts (icons with shortcut arrow overlay) | Icons |
| Loading states | Progress dialog ("Copying files…") | Dialog |
| Errors / 404 | BSOD page + cascading "Error / Fail" dialogs | Fullscreen |
| Settings (theme, sound) | Display Properties dialog | Tabbed dialog |
| Easter eggs | Minesweeper‑like mini game, Paint‑like canvas, CD player music | Apps |

---

## 2. Color tokens

Classic Win95 system palette + the 16‑color VGA set for accents. Use tokens only, never raw hex in components.

```css
:root {
  /* --- System surfaces --- */
  --c-face:          #C0C0C0; /* button face, window body, taskbar */
  --c-highlight:     #FFFFFF; /* bevel top-left outer */
  --c-light:         #DFDFDF; /* bevel top-left inner */
  --c-shadow:        #808080; /* bevel bottom-right inner */
  --c-dark-shadow:   #0A0A0A; /* bevel bottom-right outer (near-black) */
  --c-window:        #FFFFFF; /* text fields, list views, notepad page */
  --c-text:          #000000;
  --c-text-disabled: #808080; /* paired with 1px #FFF text-shadow (emboss) */

  /* --- Title bars --- */
  --c-title-active-1:   #000080; /* navy */
  --c-title-active-2:   #1084D0; /* gradient end (98-style); use solid --c-title-active-1 for strict 95 */
  --c-title-inactive-1: #808080;
  --c-title-inactive-2: #B5B5B5;
  --c-title-text:       #FFFFFF;
  --c-title-text-inactive: #DFDFDF;

  /* --- Selection / focus --- */
  --c-select-bg:   #000080;
  --c-select-text: #FFFFFF;
  --c-focus:       #000000;   /* dotted focus ring */
  --c-tooltip-bg:  #FFFFE1;
  --c-link:        #0000FF;
  --c-link-visited:#800080;

  /* --- Desktop --- */
  --c-desktop:     #008080; /* classic teal */

  /* --- VGA 16 accents (icons, charts, tags, game UI) --- */
  --vga-black:#000000; --vga-maroon:#800000; --vga-green:#008000; --vga-olive:#808000;
  --vga-navy:#000080;  --vga-purple:#800080; --vga-teal:#008080;  --vga-silver:#C0C0C0;
  --vga-gray:#808080;  --vga-red:#FF0000;    --vga-lime:#00FF00;  --vga-yellow:#FFFF00;
  --vga-blue:#0000FF;  --vga-fuchsia:#FF00FF;--vga-aqua:#00FFFF;  --vga-white:#FFFFFF;

  /* --- Special surfaces --- */
  --c-lcd-bg:      #000000; /* Minesweeper-style counters */
  --c-lcd-on:      #FF0000;
  --c-lcd-off:     #3A0000; /* unlit segments */
  --c-player-lcd:  #000000; /* CD-player time display */
  --c-player-text: #C8C800; /* olive-yellow digits, see ref 2 "[01] 00:25" */
  --c-bsod-bg:     #0000AA;
  --c-bsod-text:   #FFFFFF;
  --c-bsod-dim:    #AAAAAA;
  --c-terminal-bg: #000000;
  --c-terminal-fg: #C0C0C0;

  /* --- Glitch accents (decoration only) --- */
  --g-iridescent: conic-gradient(from 200deg, #ff8ad8, #8affff, #fffc8a, #8aff9b, #a58aff, #ff8ad8);
  --g-sky:        linear-gradient(#5A8FD8 0%, #A9C9EE 55%, #E6F0FA 100%);
  --g-grass:      #4E8F3A;
}
```

### Usage rules
- Body of every window = `--c-face`. Content areas inside (text, lists) = `--c-window`.
- Only **one** title bar is "active" (navy) at a time; all others are inactive grey. That alone sells the illusion.
- Accent VGA colors: small doses only — icons, tags, status LEDs, chart bars, Minesweeper numbers
  (1 blue, 2 green, 3 red, 4 navy, 5 maroon, 6 teal, 7 black, 8 gray).
- **No dark mode.** Optional alt scheme in Display Properties: `"Storm"` = desktop `#000000`, title `#800080`. Keep it to a token swap.
- Contrast: black on `#C0C0C0` = 11.6:1, white on `#000080` = 16:1. Never put `--c-text-disabled` on body copy.

---

## 3. Typography (free fonts only)

| Role | Font | Source / license | Fallback stack |
|---|---|---|---|
| **UI** (menus, buttons, title bars, labels, icon captions) | **W95FA** | fontsarena.com, free for personal & commercial — *agent: verify license file is shipped with the font* | `"Pixelated MS Sans Serif", Tahoma, "Segoe UI", Arial, sans-serif` |
| **Display** (hero name, big headings, boot screen) | **Pixelify Sans** (400–700) | Google Fonts, OFL | `"W95FA", monospace` |
| **Body / long text** (about, project descriptions) | **IBM Plex Sans** 400/600 | Google Fonts, OFL | `Tahoma, Arial, sans-serif` |
| **Notepad / code / terminal** | **IBM Plex Mono** 400 | Google Fonts, OFL | `"Courier New", monospace` |
| **BSOD / boot / DOS** | **VT323** | Google Fonts, OFL | `"IBM Plex Mono", monospace` |
| **LCD counters** | none — render 7‑segment digits as CSS/SVG segments | — | — |

Why the split: pixel fonts read badly in paragraphs. Chrome/UI is pixel‑faithful; long reading text
uses a clean grotesk that fits the "Tahoma / MS Sans" vibe.

```css
:root {
  --font-ui:      "W95FA", "Pixelated MS Sans Serif", Tahoma, Arial, sans-serif;
  --font-display: "Pixelify Sans", "W95FA", monospace;
  --font-body:    "IBM Plex Sans", Tahoma, Arial, sans-serif;
  --font-mono:    "IBM Plex Mono", "Courier New", monospace;
  --font-dos:     "VT323", "IBM Plex Mono", monospace;
}
```

### Type scale (px; pixel fonts must be multiples of their native size: W95FA = 16, VT323 = 20, Pixelify = 16/24/32/48)

| Token | Size / line-height | Font | Use |
|---|---|---|---|
| `--fs-ui` | 16 / 20 | ui | buttons, menus, labels, captions |
| `--fs-title` | 16 / 18 bold | ui | title bar text |
| `--fs-body` | 16 / 24 | body | paragraphs (max width ~68ch) |
| `--fs-small` | 13 / 18 | body | meta, status bar |
| `--fs-h3` | 24 / 28 | display | window section headings |
| `--fs-h2` | 32 / 36 | display | page headings |
| `--fs-h1` | 48 / 52 (mobile 32/36) | display | hero name |
| `--fs-dos` | 20 / 24 (40 on BSOD desktop) | dos | BSOD, boot log |

Rendering: on pixel fonts set `-webkit-font-smoothing: none; font-smooth: never;` and avoid fractional sizes/transforms.
Never letter-space pixel fonts. Never use italic (Win95 UI had none); emphasis = bold or underline.

---

## 4. The bevel system (core of the look)

Everything is built from four 2‑px bevels. Implement as `box-shadow` (no images).

```css
:root {
  /* raised: buttons, title-bar buttons, scrollbar thumbs */
  --bevel-raised:
    inset -1px -1px var(--c-dark-shadow), inset 1px 1px var(--c-highlight),
    inset -2px -2px var(--c-shadow),      inset 2px 2px var(--c-light);
  /* pressed / active button / toggled */
  --bevel-pressed:
    inset -1px -1px var(--c-highlight),   inset 1px 1px var(--c-dark-shadow),
    inset -2px -2px var(--c-light),       inset 2px 2px var(--c-shadow);
  /* window frame & menus & dialogs */
  --bevel-window:
    inset -1px -1px var(--c-dark-shadow), inset 1px 1px var(--c-light),
    inset -2px -2px var(--c-shadow),      inset 2px 2px var(--c-highlight);
  /* sunken: text inputs, list views, notepad page, progress track, LCD wells */
  --bevel-field:
    inset -1px -1px var(--c-highlight),   inset 1px 1px var(--c-shadow),
    inset -2px -2px var(--c-light),       inset 2px 2px var(--c-dark-shadow);
  /* shallow sunken: status bar cells, taskbar clock tray */
  --bevel-status:
    inset -1px -1px var(--c-highlight),   inset 1px 1px var(--c-shadow);
  /* default button (the one Enter triggers): extra 1px black outer ring */
  --bevel-default: 0 0 0 1px var(--c-dark-shadow), var(--bevel-raised);
}
```

Rules:
- **No border-radius anywhere.** 0px. Ever. (Only exception: radio buttons, which are drawn circles.)
- **No soft drop shadows.** Depth comes only from bevels. Optional hard shadow for glitch stacks: `4px 4px 0 #000`.
- Separators: two lines, `1px #808080` + `1px #FFFFFF` (etched).
- Focus: `outline: 1px dotted var(--c-focus); outline-offset: -4px;` inside the button. Keep it visible for keyboard users.

---

## 5. Spacing, sizing, grid

- Base unit **4px**. Allowed spacing: 2, 4, 6, 8, 12, 16, 24, 32.
- Window padding: 8px (dialogs 12px). Gap between buttons: 6px. Button row aligned right.
- Fixed control sizes (at 1x):
  - Push button: min 75×23, padding 0 12px.
  - Title bar: height 18px (+2px top/side frame). Title buttons: 16×14, glyph 8×7.
  - Taskbar: height 28px, Start button 54×22, task buttons max 160×22.
  - Checkbox/radio: 13×13.
  - Scrollbar: 16px wide, arrow buttons 16×16.
  - Desktop icon: 32×32 image, cell 75×75, caption max 2 lines.
  - Small icons (menus, title bars, taskbar): 16×16.
- **Scale:** modern screens are dense, so the entire chrome is rendered at `--ui-scale: 1` on mobile and
  `--ui-scale: 1.25`–`1.5` on desktop ≥1280px by scaling sizes (not by CSS `zoom`/`transform`, which blurs pixels).
  Bevels stay 1px lines × 2 regardless of scale. Pixel icons scale in integer steps only (16→32→48) with
  `image-rendering: pixelated`.

---

## 6. Iconography & imagery

- Style: **32×32 and 16×16 pixel art**, 16‑color VGA palette + 1px black outline, light from top‑left,
  slight isometric perspective (folders, computers, documents) — like references 5 & 6.
- **Do not ship Microsoft's original icons, the Windows flag logo, or the word "Windows"**. They're copyrighted
  and trademarked. Draw originals or use free sets:
  - `pixelarticons` (MIT) — 24px monochrome, good for UI glyphs.
  - HackerNoon `pixel-icon-library` (CC BY 4.0, attribution required).
  - Custom original 32×32 PNG/SVG for the desktop icons below (preferred).
- Start button: own logo mark (e.g. a 4‑square pixel monogram of the owner's initials in red/green/blue/yellow) + "Start".
- Required custom desktop icons: My Computer (= "About"), Folder (= Projects), Notepad doc, Mail, Recycle Bin,
  CD (= music/player), Paint palette, Minesweeper‑like bomb, Warning triangle, Error ❌ circle, Info ⓘ, Hourglass, Shortcut arrow overlay.
- Cursors: pixel arrow, pointing hand, hourglass (busy), text I‑beam. Ship as `.cur`/PNG 32×32 with `cursor: url(...) x y, auto`.
- Photos/screenshots of projects: show inside sunken frames (`--bevel-field`). Optional effect: ordered‑dither
  (Bayer 4×4) filter on hover/thumbnails for the "web‑safe" look; full‑res on open.

### Wallpapers
1. **Teal** — solid `--c-desktop`. Default for content‑heavy pages.
2. **Dithered hills** — original illustration: blue sky gradient, green rolling hills, pixel trees, slight
   JPEG/dither noise (refs 1 & 3). Used on the hero/desktop. Must be original art, not the "Bliss" photo.
3. **Clouds** — optional, Display Properties choice.

---

## 7. Components

Each component lists: anatomy → states → notes. All use tokens from §2–§5.

### 7.1 Window
Anatomy: frame (`--bevel-window`, 3px padding) → title bar → optional menu bar → optional toolbar → content → optional status bar.
- Title bar: gradient `--c-title-active-1 → --c-title-active-2` (left→right), 16px icon + bold title, right side buttons `_ □ ✕` (minimize/maximize/close), 2px gap between `□` and `✕`.
- States: active / inactive (grey title) / maximized (no frame drag, restore glyph `❐`) / minimized (only taskbar button).
- Behaviour: draggable by title bar (desktop ≥768px), z‑index raise on mousedown, double‑click title = maximize.
- Resize grip: diagonal hatch in status bar bottom‑right.
- Content area scrolls internally; page body never scrolls on desktop layout.

### 7.2 Dialog (message box)
Window without menu/min/max: title + ✕ only. Layout: 32px icon (error/warning/info/question) left, message right,
button row centered at bottom. Default button has `--bevel-default`. Width 260–420px.
Copy tone: short, deadpan, a bit funny ("Fail", "?????", "Your existence will now be erased." from refs). Content dialogs stay sincere.

### 7.3 Buttons
- Push button: `--c-face`, `--bevel-raised`, text `--font-ui`. `:active` → `--bevel-pressed` and text shifts 1px down‑right.
- Disabled: text `--c-text-disabled` + `text-shadow: 1px 1px #fff`.
- Toolbar button: flat until hover (then `--bevel-status`-like 1px raised), pressed = sunken.
- Toggle button (e.g. view mode): pressed state persists; background 1px checker dither of `#fff`/`#C0C0C0`.

### 7.4 Inputs
- Text input / textarea: `--c-window`, `--bevel-field`, padding 3px 4px, `--font-body` 16px (prevents iOS zoom).
- Select/dropdown: field + raised 16px arrow button on right.
- Checkbox: 13×13 sunken white box, black pixel check. Radio: 12px circle drawn with 4 colored arcs (SVG), black dot.
- Slider: thin etched track, thumb 11×21 raised pentagon (ref 2).
- Validation error = small Error dialog or red text in status bar; no red outlines on fields.

### 7.5 Menu bar & dropdown menus
- Menu bar items: underline the access key letter (`F̲ile`). Hover/open = `--c-select-bg` + white text.
- Dropdown: `--bevel-window`, 2px padding, items 20px tall, 16px icon gutter, separators etched, `▸` for submenus, shortcut text right‑aligned.

### 7.6 Taskbar & Start menu
- Taskbar fixed bottom, full width, `--c-face`, top edge 1px `--c-light` + 1px `--c-highlight`.
- Left: Start button (bold, pressed while menu open). Middle: one task button per open window (active = pressed + bold). Right: tray (`--bevel-status`) with small icons (sound toggle, language) + clock `HH:MM AM/PM`.
- Start menu: opens upward, vertical side banner (navy gradient, rotated display text = owner name / "Portfolio 95"), 32px icon items: Projects, About, Resume, Contact, Settings, separator, "Shut Down…" (= fun shutdown screen "It's now safe to close this tab").

### 7.7 Desktop icons
Icon 32px + caption (white text, 1px black text‑shadow on teal; on photo wallpaper use dotted‑outline label bg).
Selected: icon gets navy 50% dither overlay, caption bg `--c-select-bg`. Single click selects, double click opens (mobile: single tap opens).

### 7.8 Explorer / list views (Projects)
- Icon view: grid of 32px icons + captions.
- Details view: table with raised column headers, sortable (header pressed on click), rows 20px, selected row navy.
- Left optional tree view: dotted connector lines, `+`/`−` 9px boxes.
- Address bar + toolbar (Back / Forward / Up / Views).

### 7.9 Tabs (Properties dialogs — Skills, Settings)
Tabs raised, selected tab 2px taller and merges with panel (no bottom line). Panel = `--bevel-window`.

### 7.10 Progress bar
Sunken track; fill = discrete navy blocks (8×14, 2px gap) — never a smooth bar (ref 1 "Loading..."). Used for page loads, image loads, "Copying files" fake transitions.

### 7.11 Scrollbars
Custom styled (WebKit `::-webkit-scrollbar*` + `scrollbar-color` fallback): track = 1px checker of `#fff`/`#C0C0C0`, thumb & arrow buttons raised.

### 7.12 Tooltip
`--c-tooltip-bg`, 1px black border, `--font-ui`, appears after 500ms, no animation.

### 7.13 Status bar
Bottom of window, cells with `--bevel-status`, e.g. `12 object(s)` | `Last modified: 2026`.

### 7.14 Special apps (decorative/interactive)
- **Notepad** — white sunken page, `--font-mono`, menu `File Edit Search Help`. Used for About.
- **Paint‑like** — tool palette 2‑column grid of 25×25 raised buttons, color palette 2×14 swatches (VGA colors + extras), canvas. Optional: let visitors draw.
- **Minesweeper‑like** — LCD counters (7‑segment red on black, sunken), smiley status button (😐 → 😮 on press → 😎 win → 😵 lose — draw as pixel art, not emoji).
- **CD Player** — black LCD `[01] 00:25` in `--c-player-text`, transport buttons ▶ ❚❚ ■ ⏮ ⏪ ⏩ ⏭ ⏏, spinning iridescent CD (`--g-iridescent` radial with hole) when playing.
- **"Virus" popup** — title `GHOST_IN_THE_MACHINE.exe`, dithered B/W eye image (original art), 3 silly buttons. Easter egg only.

### 7.15 Full-screen states
- **Boot screen** (first visit, ≤2.5s, skippable on any key/tap, skipped on repeat visits): black bg, VT323 POST log lines appearing → logo splash → desktop.
- **BSOD 404**: `--c-bsod-bg`, VT323, centered grey label block ` PORTFOLIO ` inverted, text: "A fatal exception 404 has occurred… Press any key to return to the desktop." Any key/tap → home.
- **Shutdown**: black → orange/amber text "It's now safe to close this tab."

---

## 8. Glitch layer (Glitch 95)

Used sparingly. Effects, in order of preference:
1. **Error cascade** — the same dialog stacked 8–15× offset by (+12px, +12px), each a few ms apart (refs 1 & 3). Use on hero intro or when the visitor clicks Recycle Bin.
2. **Window trail** — while dragging a window fast, leave 3–6 fading ghost copies (classic "frozen OS" smear).
3. **Dither / low‑color** — Bayer dither on images, posterized wallpaper.
4. **Chromatic shift** — 1–2px red/cyan offset on headline text, only on hover, max 200ms.
5. **Sticker chaos** — decorative floating icons (CD, tamagotchi‑like egg, tree, smiley) at angles on the hero only.

Limits: no flashing > 3 times/second (WCAG 2.3.1); all glitch motion disabled under `prefers-reduced-motion: reduce`.

---

## 9. Motion

- Win95 had almost no easing. Use **`steps()`** or no transition. Never `ease-in-out` fades on UI chrome.
- Window open/close: optional "zoom outline" — a 1px dotted rectangle animates from icon/taskbar to window rect in `steps(6)`, 150ms, then window appears instantly.
- Menus: instant, or 100ms slide‑down via `steps(4)`.
- Hover states: instant.
- Busy: switch cursor to hourglass + show progress dialog if > 400ms.
- `prefers-reduced-motion`: disable boot animation, outline zoom, cascades, trails.

## 10. Sound (optional, off by default)
Toggle in tray. Short original chimes (startup, error "ding", click). Never autoplay before user interaction. No copyrighted Microsoft sounds.

---

## 11. Responsive behaviour

| Breakpoint | Behaviour |
|---|---|
| ≥1024px | Full desktop: free‑floating draggable windows, desktop icons in left column grid, taskbar. |
| 768–1023 | Windows open centered, draggable but clamped to viewport; max width 90vw. |
| <768 (mobile) | **Every window opens maximized** (full viewport minus taskbar). No dragging. Desktop icons in a 4‑col grid. Taskbar stays (Start + active task + clock). Back = close window. Side gutters 16px inside content. No horizontal scroll. |

Touch targets ≥ 44px on mobile: enlarge buttons/menus via `--ui-scale` while keeping the bevel style.

---

## 12. Accessibility & semantics (non‑negotiable)

- Real HTML: `<button>`, `<nav>`, `<main>`, headings in order. Windows = `role="dialog"` only for modals; content windows are `<section aria-labelledby="title-id">`.
- Every page/section reachable by **URL** (`/projects`, `/projects/:slug`, `/about`, `/contact`) — the desktop is a skin, not a trap. Deep link opens the desktop with that window focused.
- Keyboard: Tab order sane, Esc closes the top window/menu, Enter = default button, Alt+access keys optional.
- Provide "Plain view" link in Start menu / footer for a no‑chrome readable version (also helps SEO and recruiters in a hurry).
- Alt text on all project images; decorative glitch elements `aria-hidden="true"`.

---

## 13. Implementation notes for agents

- Optional base: **98.css** (MIT) or **React95** (MIT) can be used as a starting point, but override with the tokens here
  and remove any bundled Microsoft icons/logos.
- Put tokens in `styles/tokens.css` (§2–§5 verbatim), components consume tokens only.
- Suggested component names: `Window`, `TitleBar`, `MenuBar`, `Menu`, `Button`, `Dialog`, `Taskbar`, `StartMenu`,
  `DesktopIcon`, `ExplorerView`, `Tabs`, `ProgressBar`, `StatusBar`, `Tooltip`, `TextField`, `Checkbox`, `Radio`,
  `Slider`, `LcdCounter`, `Notepad`, `CdPlayer`, `ErrorCascade`, `BootScreen`, `Bsod`.
- Window manager state: `{ id, title, icon, x, y, w, h, z, state: 'normal'|'max'|'min', active }`. Persist open windows in URL (focused one) and `localStorage` (positions, best effort).
- Test every component at 1x and 1.5x scale, and at 375px width.

## 14. Do / Don't

**Do:** hard 1px edges · grey `#C0C0C0` everywhere · one navy active title · pixel icons at integer scale · deadpan humor in system copy · readable body text.

**Don't:** rounded corners · blurred shadows · glassmorphism/gradients outside title bars and glitch art · emoji as icons · Microsoft logos/icons/sounds · pixel fonts for paragraphs · glitch effects on content the visitor needs to read.
