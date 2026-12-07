import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startRotation, stepRotation } from '../pages/about/rotate.ts';
import { centre, clamp, fitResizable, fitScale, fitWidth } from '../src/geometry.ts';
import { existsSync } from 'node:fs';
import { HOME_META, ORIGIN, metaTags, pageMeta } from '../src/meta.ts';
import { DESKTOP, PAGES, findPage } from '../src/pages.ts';
import { pluginSrc, readMobile, withPage } from '../src/params.ts';
import { activeMessage, readOpen, readSize } from '../src/protocol.ts';
import { CONTACT_EMAIL, MAX_MESSAGE, readContact } from '../src/contact.ts';
import { buildEmail, handleContact, type ContactEnv } from '../worker/contact.ts';
import { GENRES, presetUrl } from '../pages/daw/links.ts';
import { EXPERIENCE, TOPICS, projectId } from '../pages/work/projects.ts';
import { PAGES as CV_PAGES, PDF } from '../pages/cv/pages.ts';

test('mobile: the parameter wins, else detection', () => {
  assert.equal(readMobile('?mobile=true', () => false), true);
  assert.equal(readMobile('?mobile=false', () => true), false);
  assert.equal(readMobile('?mobile=maybe', () => true), true);
  assert.equal(readMobile('', () => false), false);
});

test('page: found by any case, unknown ones are ignored', () => {
  assert.equal(findPage('mymusic')?.id, 'MyMusic');
  assert.equal(findPage('nope'), undefined);
  assert.equal(findPage(null), undefined);
  for (const id of DESKTOP) assert.ok(findPage(id));
});

test('withPage keeps the mobile parameter', () => {
  assert.equal(withPage('?mobile=true', 'MyMusic'), '?mobile=true&page=MyMusic');
  assert.equal(withPage('?page=MyMusic', null), '');
});

test('the active message tells a plugin whether its window is on top', () => {
  assert.deepEqual(activeMessage(false), { type: 'ivancodes:active', active: false });
});

test('pluginSrc passes the mobile flag', () => {
  assert.equal(pluginSrc('/plugins/ivamp/', true, 'https://a.dev/?page=x'), 'https://a.dev/plugins/ivamp/?mobile=true');
});

test('readSize accepts only a valid size message', () => {
  assert.deepEqual(readSize({ type: 'ivancodes:size', width: 424, height: 741.2 }), { width: 424, height: 742 });
  const bad = [null, 'x', {}, { type: 'ivancodes:size', width: 0, height: 5 }, { type: 'ivancodes:size', width: '4', height: 5 }];
  for (const b of bad) assert.equal(readSize(b), undefined);
});

test('readOpen accepts only an open message with a page id', () => {
  assert.equal(readOpen({ type: 'ivancodes:open', page: 'MyMusic' }), 'MyMusic');
  for (const b of [null, { type: 'ivancodes:open' }, { type: 'ivancodes:size', page: 'x' }, { type: 'ivancodes:open', page: 5 }]) {
    assert.equal(readOpen(b), undefined);
  }
});

test('About Me is a web page with its desktop size', () => {
  const p = findPage('aboutme');
  assert.equal(p?.kind, 'web');
  assert.ok(p.url.endsWith('/') && p.width > 0 && p.height > 0);
});

test('resizable windows fit their width, and keep the height the visitor wants within the screen', () => {
  const chrome = { w: 16, h: 47 };
  assert.deepEqual(fitResizable({ w: 603, h: 420 }, chrome, { w: 1920, h: 1080 }, 420), { k: 1, h: 420 });
  assert.equal(fitResizable({ w: 603, h: 420 }, chrome, { w: 1920, h: 600 }, 900).h, 600 - 47 - 16);
  assert.equal(fitResizable({ w: 603, h: 420 }, chrome, { w: 1920, h: 1080 }, 10).h, 120);
  assert.ok(fitResizable({ w: 603, h: 420 }, chrome, { w: 500, h: 1080 }, 420).k < 1);
});

test('widened windows keep at least their content width and fit the screen', () => {
  const chrome = { w: 16, h: 55 };
  const content = { w: 494, h: 554 };
  assert.equal(fitWidth(content, 1, chrome, { w: 1920, h: 1080 }, 800), 800);
  assert.equal(fitWidth(content, 1, chrome, { w: 1920, h: 1080 }, 100), 494);
  assert.equal(fitWidth(content, 1, chrome, { w: 1000, h: 1080 }, 5000), 1000 - 16 - 16);
  // A screen narrower than the page: the page is scaled down and can't be widened.
  const k = fitResizable(content, chrome, { w: 400, h: 800 }, 554).k;
  assert.equal(fitWidth(content, k, chrome, { w: 400, h: 800 }, 900), Math.round(494 * k));
});

test('game boxes change one at a time to a random game, never one twice at once', () => {
  let r = startRotation(3, 7);
  assert.equal(new Set(r.shown).size, 3);
  const seen = new Set<number>();
  for (let i = 0; i < 200; i++) {
    const before = r;
    r = stepRotation(r, 7);
    assert.equal(new Set(r.shown).size, 3);
    assert.equal(r.shown.filter((g, j) => g !== before.shown[j]).length, 1);
    r.shown.forEach((g) => seen.add(g));
  }
  assert.equal(seen.size, 7);
  assert.equal(startRotation(3, 7, () => 0.999).shown.every((g) => g >= 0 && g < 7), true);
  const two = startRotation(3, 2);
  assert.deepEqual(stepRotation(two, 2), two);
});

test('windows fit the screen, start centred and keep their title bar reachable', () => {
  const chrome = { w: 16, h: 47 };
  assert.equal(fitScale({ w: 424, h: 742 }, chrome, { w: 1920, h: 1080 }), 1);
  assert.ok(fitScale({ w: 424, h: 742 }, chrome, { w: 1366, h: 650 }) < 1);
  assert.deepEqual(centre({ w: 400, h: 200 }, { w: 1000, h: 800 }), { x: 300, y: 300 });
  assert.deepEqual(clamp({ x: -900, y: -50 }, { w: 400, h: 200 }, { w: 1000, h: 800 }), { x: -340, y: 0 });
});

test('link previews: every page has absolute, safe, single tags and its own image', () => {
  for (const m of [HOME_META, ...PAGES.map(pageMeta)]) {
    assert.ok(m.title.length > 0 && m.title.length < 60, m.title);
    assert.ok(m.description.length > 0 && m.description.length <= 160, m.description);
    const tags = metaTags(m);
    assert.equal(new Set(tags.map((t) => t.key)).size, tags.length, 'a tag appears twice');
    for (const t of tags) {
      assert.ok(t.value && !/undefined|null/.test(t.value), `${t.key} is empty`);
      // The Worker sets these with HTMLRewriter, so keep them free of characters that need escaping.
      assert.ok(!/["<>&]/.test(t.value), `${t.key}: ${t.value}`);
    }
    for (const url of [m.url, m.image]) assert.ok(url.startsWith(`${ORIGIN}/`), url);
    assert.ok(existsSync(new URL(`../public${new URL(m.image).pathname}`, import.meta.url)), `${m.image}: run npm run og`);
  }
});

test('Contact Me is a fixed popup on the desktop', () => {
  const p = findPage('contacts');
  assert.equal(p?.kind, 'web');
  assert.equal(p.popup, true);
  assert.ok(DESKTOP.includes(p.id));
});

test("Let's Make Music is a fixed popup on the desktop, and every genre opens a DAW preset", () => {
  const p = findPage('daw');
  assert.equal(p?.kind, 'web');
  assert.equal(p.popup, true);
  assert.deepEqual([p.width, p.height], [321, 460]);
  assert.ok(DESKTOP.includes(p.id));
  assert.equal(presetUrl('Axolotl'), 'https://ivancodes.dev/daw/?preset=Axolotl');
  for (const g of GENRES) {
    assert.ok(existsSync(new URL(`../pages/daw/img/${g.icon}.svg`, import.meta.url)), `${g.icon}: run npm run icons`);
  }
});

test('contact form: needs a message and one plain email address', () => {
  const ok = readContact({ message: '  Hi!  ', email: ' a.b+c@site.dev ' });
  assert.deepEqual(ok, { ok: true, form: { message: 'Hi!', email: 'a.b+c@site.dev', website: '' } });
  assert.equal(readContact({ message: ' ', email: 'a@b.dev' }).ok, false);
  assert.equal(readContact({ message: 'x'.repeat(MAX_MESSAGE + 1), email: 'a@b.dev' }).ok, false);
  const badEmails = ['', 'a', 'a@b', 'a b@c.dev', 'a@b.dev\r\nBcc: x@y.dev', 'a@b.dev>, <x@y.dev', 'Ivan <a@b.dev>', 5];
  for (const email of badEmails) assert.equal(readContact({ message: 'Hi', email }).ok, false, String(email));
  assert.equal(readContact(null).ok, false);
});

test('contact email: Reply-To is the visitor, text survives any language', () => {
  const raw = buildEmail({ message: "Привет!\nLet's talk", email: 'a@b.dev' }, new Date(0), 'id1');
  const [head, body] = raw.split('\r\n\r\n');
  assert.match(head, /^From: ivancodes\.dev <contact@ivancodes\.dev>\r\n/);
  assert.ok(head.includes(`To: <${CONTACT_EMAIL}>`));
  assert.ok(head.includes('Reply-To: <a@b.dev>'));
  assert.ok(head.includes('Message-ID: <id1@ivancodes.dev>'));
  assert.ok(head.split('\r\n').every((l) => /^[\x20-\x7e]*$/.test(l)), 'headers are plain ASCII');
  const text = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
  assert.ok(text.startsWith("Привет!\r\nLet's talk\r\n"));
});

test('contact endpoint: only POSTs from the site, limited, and bots get a silent no', async () => {
  const sent: string[] = [];
  let allowed = true;
  const env: ContactEnv = { send: async (_f, _t, raw) => void sent.push(raw), allow: async () => allowed };
  const post = (body: unknown, origin = 'https://ivancodes.dev') =>
    handleContact(new Request('https://ivancodes.dev/api/contact', { method: 'POST', headers: { origin }, body: JSON.stringify(body) }), env);

  assert.equal((await post({ message: 'Hi', email: 'a@b.dev' })).status, 200);
  assert.equal(sent.length, 1);
  assert.equal((await post({ message: 'Hi', email: 'a@b.dev', website: 'spam.biz' })).status, 200);
  assert.equal(sent.length, 1, 'the trap field drops the message');
  assert.equal((await post({ message: '', email: 'a@b.dev' })).status, 400);
  assert.equal((await post({ message: 'Hi', email: 'a@b.dev' }, 'https://evil.dev')).status, 403);
  assert.equal((await handleContact(new Request('https://ivancodes.dev/api/contact'), env)).status, 405);
  allowed = false;
  assert.equal((await post({ message: 'Hi', email: 'a@b.dev' })).status, 429);
  assert.equal(sent.length, 1);
});

test("What I'm Working On: a desktop folder of two pages, both with their projects", () => {
  const folder = findPage('mywork');
  assert.equal(folder?.kind, 'folder');
  assert.ok(DESKTOP.includes(folder.id));
  assert.deepEqual(folder.items.map((i) => i.page), ['MyWorkMusic', 'MyWorkGames']);
  for (const item of folder.items) {
    const p = findPage(item.page);
    assert.equal(p?.kind, 'web', item.page);
    assert.equal(p.maximizable, true, item.page);
    assert.ok(existsSync(new URL(`../public${item.icon}`, import.meta.url)), `${item.icon}: run npm run icons`);
  }
  // About Me and Let's Make Music already link to these ids.
  assert.equal(findPage('myworkmusic')?.id, 'MyWorkMusic');
  assert.equal(findPage('myworkgames')?.id, 'MyWorkGames');
  for (const cats of Object.values(TOPICS)) {
    assert.ok(cats.length > 0 && cats.every((c) => c.name && c.projects.length > 0));
  }
  assert.equal(TOPICS.music.find((c) => c.name === 'VST')?.projects.length, 5);
});

test('Little Physics: a desktop icon that opens Game Development on Little Physics', () => {
  const p = findPage('littlephysics'); // About Me links here
  assert.equal(p?.kind, 'web');
  assert.ok(DESKTOP.includes(p.id));
  assert.ok(existsSync(new URL(`../public${p.icon}`, import.meta.url)), 'run npm run icons');
  const games = findPage('myworkgames');
  assert.equal(games?.kind, 'web');
  assert.equal(p.url, games.url);
  const project = TOPICS.games.flatMap((c) => c.projects).find((x) => projectId(x) === p.project);
  assert.equal(project?.name, 'Little Physics');
  assert.ok(project.sections?.some((s) => s.blocks.some((b) => b.kind === 'links' && 'url' in b.items[0] && b.items[0].url.includes('assetstore.unity.com'))));
});

test("What I'm Working On: every game project shows something, with its pictures and videos in place", () => {
  const file = (name: string) => new URL(`../pages/work/img/${name}`, import.meta.url);
  for (const cat of TOPICS.games) {
    for (const p of cat.projects) {
      assert.ok(p.sections?.length, `${p.name} has nothing to show`);
      assert.ok(p.icon?.endsWith('.svg') && existsSync(file(p.icon)), `${p.name}: run npm run icons`);
    }
  }
  const projects = [...Object.values(TOPICS).flat().flatMap((c) => c.projects), ...EXPERIENCE];
  const blocks = projects.flatMap((p) => p.sections ?? []).flatMap((s) => s.blocks);
  for (const b of blocks) {
    if (b.kind === 'images') {
      for (const i of b.items) {
        const at = i.from ? new URL(`../pages/${i.from}/img/${i.file}`, import.meta.url) : file(i.file);
        assert.ok(existsSync(at) && i.alt, i.file);
      }
    }
    if (b.kind === 'youtube') assert.match(b.id, /^[\w-]{11}$/);
    if (b.kind === 'vimeo') assert.match(b.id, /^\d+$/);
    if (b.kind === 'video') assert.ok(b.src.startsWith('https://'), b.src);
  }
  assert.ok(blocks.some((b) => b.kind === 'youtube'), 'YouTube plays on the page');
  const needs = TOPICS.games.flatMap((c) => c.projects).find((p) => p.name === 'Little Needs');
  assert.deepEqual(needs?.sections?.map((s) => s.title), ['Little Needs', 'Little Actions']);
});

test("What I'm Working On: Music's DAW has Let's Make Music's genre buttons", () => {
  const daw = TOPICS.music.flatMap((c) => c.projects).find((p) => p.name === 'DAW');
  const genres = daw?.sections?.flatMap((s) => s.blocks).find((b) => b.kind === 'genres');
  assert.deepEqual(genres?.kind === 'genres' && genres.items.map((g) => g.url), GENRES.map((g) => presetUrl(g.preset)));
});

test("What I'm Working On: every music project shows something; each VST tries out in IvanDAW and links to the DAW page", () => {
  for (const cat of TOPICS.music) {
    for (const p of cat.projects) {
      assert.ok(p.sections?.length, `${p.name} has nothing to show`);
      assert.ok(p.icon?.endsWith('.svg') && existsSync(new URL(`../pages/work/img/${p.icon}`, import.meta.url)), `${p.name}: run npm run icons`);
    }
  }
  const vst = TOPICS.music.find((c) => c.name === 'VST')!.projects;
  for (const p of vst) {
    const blocks = p.sections![0].blocks;
    assert.deepEqual(blocks.slice(0, 2).map((b) => b.kind), ['button', 'soon'], p.name);
    const try_ = blocks[0];
    assert.ok(try_.kind === 'button' && 'url' in try_ && try_.url.startsWith('https://ivancodes.dev/daw/?preset='), p.name);
    const links = blocks.at(-1)!;
    assert.ok(links.kind === 'links' && links.items.some((l) => 'page' in l && findPage(l.page)?.id === 'DAW'), p.name);
  }
  const player = TOPICS.music.flatMap((c) => c.projects).find((p) => p.name === 'V91 Player');
  const listen = player?.sections?.[0].blocks[0];
  assert.ok(listen?.kind === 'button' && 'page' in listen && findPage(listen.page)?.id === 'MyMusic');
});

test('Work Experience: a desktop icon, and a button with a picture for every game of the old projects page', () => {
  const p = findPage('workexperience');
  assert.equal(p?.kind, 'web');
  assert.equal(p.url, '/pages/work/experience/');
  assert.equal(p.maximizable, true);
  assert.ok(DESKTOP.includes(p.id));
  assert.ok(existsSync(new URL(`../public${p.icon}`, import.meta.url)), 'run npm run icons');
  assert.equal(EXPERIENCE.length, 7);
  for (const x of EXPERIENCE) {
    assert.ok(x.icon && existsSync(new URL(`../pages/work/img/${x.icon}`, import.meta.url)), x.name);
    assert.ok(x.sections?.[0].blocks.some((b) => b.kind === 'list'), x.name);
  }
  assert.equal(new Set(EXPERIENCE.map(projectId)).size, EXPERIENCE.length);
  assert.equal(projectId(EXPERIENCE[2]), 'om-nom-run');
});

test('desktop icons in their order', () => {
  assert.deepEqual(DESKTOP, ['AboutMe', 'MyWork', 'DAW', 'Beatality', 'LittlePhysics', 'WorkExperience', 'CV', 'MyMusic', 'Contacts']);
  for (const id of DESKTOP) assert.ok(existsSync(new URL(`../public${findPage(id)!.icon}`, import.meta.url)), `${id}: run npm run icons`);
});

test('Beatality: a desktop icon that opens Music on Beatality', () => {
  const p = findPage('beatality');
  const music = findPage('myworkmusic');
  assert.ok(p?.kind === 'web' && music?.kind === 'web');
  assert.equal(p.url, music.url);
  // The build gives the shared HTML file Music's own link-preview tags, so Music must come first.
  assert.ok(PAGES.indexOf(music) < PAGES.indexOf(p));
  const project = TOPICS.music.flatMap((c) => c.projects).find((x) => projectId(x) === p.project);
  assert.equal(project?.name, 'Beatality');
});

test('CV: a widenable web page with the PDF to download and every page drawn', () => {
  const p = findPage('cv');
  assert.ok(p?.kind === 'web' && p.maximizable);
  assert.ok(existsSync(new URL(`../public${PDF}`, import.meta.url)));
  assert.ok(CV_PAGES.length > 0);
  for (const page of CV_PAGES) {
    assert.ok(existsSync(new URL(`../pages/cv/img/${page.file}`, import.meta.url)), 'run scripts/make-cv.py');
    for (const l of page.links) assert.ok(l.url.startsWith('http') && l.x >= 0 && l.x + l.w <= 1 && l.y + l.h <= 1, l.url);
  }
});
