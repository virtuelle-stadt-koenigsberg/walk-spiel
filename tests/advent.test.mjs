// Tests the Advent doors shared by the game (index.html) and the archive page (advent/index.html).
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const game = read('index.html');
const page = read('advent/index.html');
const LANGS = ['en', 'de', 'fr', 'pl', 'ru', 'zh-Hant', 'ja', 'ko'];

// Loads advent/doors.js the way a browser does (a classic script) and returns its globals; `now` fixes the date.
function load(now) {
  const src = read('advent/doors.js');
  const D = now ? class extends Date { constructor(...a) { super(...(a.length ? a : [now])); } } : Date;
  return new Function('Date', `${src}\nreturn {ADVENT_DOORS, ADVENT, adventOpen};`)(D);
}

test('both pages load the one shared doors.js, and the game no longer has its own copy', () => {
  assert.match(game, /<script src="advent\/doors\.js"><\/script>\n<script>/);
  assert.ok(game.indexOf('advent/doors.js') < game.indexOf('<script>'), 'doors.js loads before the game scripts');
  assert.doesNotMatch(game, /const ADVENT_DOORS=|const ADVENT=|function adventOpen/);
  assert.match(page, /<script src="doors\.js"><\/script>/);
  assert.doesNotMatch(page, /const ADVENT_DOORS=|const ADVENT=|function adventOpen/);
});

test('24 doors, each with a title, place and story in all eight languages', () => {
  const { ADVENT_DOORS, ADVENT } = load();
  assert.deepEqual(ADVENT_DOORS.map((d) => d.n), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.deepEqual(Object.keys(ADVENT).sort(), [...LANGS].sort());
  for (const l of LANGS) {
    for (const d of ADVENT_DOORS) for (const s of 'TPS') assert.ok(ADVENT[l][`adv${d.n}${s}`], `${l} adv${d.n}${s}`);
    for (const k of ['advTitle', 'advArch', 'advWalk', 'advPlay', 'advSoon', 'advWhere', 'advShow']) assert.equal(typeof ADVENT[l][k], 'string', `${l} ${k}`);
    assert.equal(typeof ADVENT[l].advDoor, 'function', `${l} advDoor`);
  }
});

test('a door opens on its day in December 2026 and stays open', () => {
  assert.equal(load(new Date(2026, 10, 30, 23, 59)).adventOpen(1), false);
  const dec16 = load(new Date(2026, 11, 16, 0, 1));
  assert.equal(dec16.adventOpen(16), true);
  assert.equal(dec16.adventOpen(17), false);
  assert.equal(load(new Date(2027, 0, 3)).adventOpen(24), true);
});

test('the archive map is the game’s embedded city map, on the same coordinates', () => {
  const b64 = game.match(/const KB_MAP_EMBED='data:image\/webp;base64,([^']+)'/)[1];
  assert.ok(Buffer.from(b64, 'base64').equals(readFileSync(new URL('../advent/map.webp', import.meta.url))), 'advent/map.webp matches KB_MAP_EMBED');
  const mapv = (s) => s.match(/const MAPV=(\{x0:-?\d+,x1:-?\d+,z0:-?\d+,z1:-?\d+\})/)[1];
  assert.equal(mapv(page), mapv(game));
});

test('the archive page sets no cookie and sends nothing', () => {
  assert.doesNotMatch(page, /document\.cookie|fetch\(|sendBeacon|XMLHttpRequest|KBNET/);
});

test('the game opens the Advent panel for ?door=N', () => {
  assert.match(game, /searchParams\.has\('door'\)/);
  assert.match(game, /if\(linkDoor\)\{const n=linkDoor;linkDoor=0;open\(n\);return;\}/);
});
