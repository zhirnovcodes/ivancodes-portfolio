import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startRotation, stepRotation } from '../pages/about/rotate.ts';
import { centre, clamp, fitResizable, fitScale } from '../src/geometry.ts';
import { existsSync } from 'node:fs';
import { HOME_META, ORIGIN, metaTags, pageMeta } from '../src/meta.ts';
import { DESKTOP, PAGES, findPage } from '../src/pages.ts';
import { pluginSrc, readMobile, withPage } from '../src/params.ts';
import { readOpen, readSize } from '../src/protocol.ts';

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
