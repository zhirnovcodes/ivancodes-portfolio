import assert from 'node:assert/strict';
import { test } from 'node:test';
import { centre, clamp, fitScale } from '../src/geometry.ts';
import { DESKTOP, findPage } from '../src/pages.ts';
import { pluginSrc, readMobile, withPage } from '../src/params.ts';
import { readSize } from '../src/protocol.ts';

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

test('windows fit the screen, start centred and keep their title bar reachable', () => {
  const chrome = { w: 16, h: 47 };
  assert.equal(fitScale({ w: 424, h: 742 }, chrome, { w: 1920, h: 1080 }), 1);
  assert.ok(fitScale({ w: 424, h: 742 }, chrome, { w: 1366, h: 650 }) < 1);
  assert.deepEqual(centre({ w: 400, h: 200 }, { w: 1000, h: 800 }), { x: 300, y: 300 });
  assert.deepEqual(clamp({ x: -900, y: -50 }, { w: 400, h: 200 }, { w: 1000, h: 800 }), { x: -340, y: 0 });
});
