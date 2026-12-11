// Tests the game's server client (KBNET in index.html) without a browser: the game must keep working
// when the server is missing, slow, down or over its daily quota.
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('const KBNET=(function(){');
const end = html.indexOf('})();', start) + 5;
assert.ok(start > 0 && end > start, 'KBNET block found in index.html');
const SRC = html.slice(start, end);

// Builds a fresh KBNET with stubbed browser globals. `base` overrides KBNET_BASE.
function load({ base = 'https://api.test', search = '', fetchImpl, storage = new Map(), now = () => Date.now() } = {}) {
  const calls = [], replaced = [];
  const env = {
    location: { search, href: 'https://1736.koenigsberg.city/' + search, pathname: '/', hash: '' },
    URL,
    history: { state: null, replaceState: (st, t, u) => replaced.push(u) },
    localStorage: { getItem: (k) => (storage.has(k) ? storage.get(k) : null), setItem: (k, v) => storage.set(k, String(v)) },
    crypto: { randomUUID: () => '12345678-1234-4123-8123-123456789abc' },
    window: { addEventListener() {} },
    LANG: 'de',
    PHONE: true,
    URLSearchParams,
    AbortController,
    setTimeout: (f, ms) => setTimeout(f, Math.min(ms, 50)),
    clearTimeout,
    Date: class extends Date { static now() { return now(); } },
    fetch: async (url, opts) => {
      calls.push({ url, opts, body: opts.body ? JSON.parse(opts.body) : undefined });
      return fetchImpl ? fetchImpl(url, opts) : new Response('{}', { status: 200 });
    },
  };
  const src = SRC.replace(/const KBNET_BASE='[^']*';/, `const KBNET_BASE=${JSON.stringify(base)};`);
  const KBNET = new Function(...Object.keys(env), `${src}\nreturn KBNET;`)(...Object.values(env));
  return { KBNET, calls, storage, replaced };
}
const json = (status, body) => new Response(body === undefined ? null : JSON.stringify(body), { status });
const walk = { seq: '674532641', duration_s: 300, day: '2026-12-06', posted: false };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('switched off (empty address): no requests, no player ID', async () => {
  const { KBNET, calls, storage } = load({ base: '' });
  assert.equal(KBNET.enabled(), false);
  KBNET.event('load');
  assert.equal(await KBNET.board(), null);
  assert.equal(await KBNET.post(walk), null);
  await wait(80);
  assert.equal(calls.length, 0);
  assert.equal(storage.size, 0);
});

test('ships pointing at the deployed server', () => {
  assert.match(SRC, /const KBNET_BASE='https:\/\/walk-spiel-server\.thinkpanda\.workers\.dev';/);
});

test('?api= accepts only localhost', () => {
  assert.equal(load({ base: '', search: '?api=http://localhost:8787' }).KBNET.enabled(), true);
  assert.equal(load({ base: '', search: '?api=https://evil.example' }).KBNET.enabled(), false);
  assert.equal(load({ base: '', search: '?api=http://localhost.evil.example' }).KBNET.enabled(), false);
});

test('posting creates the player ID once, sends text/plain JSON without credentials', async () => {
  const { KBNET, calls, storage } = load({ fetchImpl: () => json(201, { id: 1, rank: 3 }) });
  assert.equal(storage.has('kb1736-player'), false);
  const r = await KBNET.post(walk, 'Anna');
  assert.deepEqual(r, { status: 201, body: { id: 1, rank: 3 } });
  assert.equal(storage.get('kb1736-player'), '12345678-1234-4123-8123-123456789abc');
  const c = calls[0];
  assert.equal(c.url, 'https://api.test/result');
  assert.equal(c.opts.headers['Content-Type'], 'text/plain');
  assert.equal(c.opts.credentials, 'omit');
  assert.deepEqual(c.body, { player_id: '12345678-1234-4123-8123-123456789abc', day: '2026-12-06', seq: '674532641', duration_s: 300, name: 'Anna' });
  await KBNET.post(walk);
  assert.equal(calls[1].body.player_id, c.body.player_id);
  assert.equal('name' in calls[1].body, false);
});

test('a network failure closes the board for 5 minutes', async () => {
  let t = 1_000_000;
  const { KBNET, calls } = load({ now: () => t, fetchImpl: () => { throw new TypeError('Failed to fetch'); } });
  assert.equal(await KBNET.board(), null);
  assert.equal(KBNET.up(), false);
  assert.equal(await KBNET.board(), null);
  assert.equal(calls.length, 1, 'no second request while closed');
  t += 300_001;
  assert.equal(KBNET.up(), true);
});

test('a slow server times out after 4 s and counts as down', async () => {
  const { KBNET } = load({
    fetchImpl: (_u, opts) => new Promise((_res, rej) => opts.signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))),
  });
  assert.equal(await KBNET.board(), null); // the stubbed setTimeout makes the 4 s abort fire at once
  assert.equal(KBNET.up(), false);
});

test('a quota answer closes the board until 00:00 UTC', async () => {
  let t = Date.UTC(2026, 11, 6, 22, 30);
  const { KBNET } = load({ now: () => t, fetchImpl: () => json(503, { error: 'unavailable', quota: true }) });
  assert.equal(await KBNET.board(), null);
  t = Date.UTC(2026, 11, 6, 23, 59, 59);
  assert.equal(KBNET.up(), false);
  t = Date.UTC(2026, 11, 7, 0, 0, 0);
  assert.equal(KBNET.up(), true);
});

test("Cloudflare's own 429 (daily request limit) also waits for 00:00 UTC; the player cap does not", async () => {
  let t = Date.UTC(2026, 11, 6, 12);
  const a = load({ now: () => t, fetchImpl: () => new Response('error code: 1027', { status: 429 }) });
  assert.equal(await a.KBNET.board(), null);
  assert.equal(a.KBNET.up(), false);
  const b = load({ fetchImpl: () => json(429, { error: 'cap' }) });
  assert.deepEqual(await b.KBNET.post(walk), { status: 429, body: { error: 'cap' } });
  assert.equal(b.KBNET.up(), true);
});

test('events: each name once a session, in one batch, with language and tier only', async () => {
  const { KBNET, calls } = load({ fetchImpl: () => json(204) });
  KBNET.event('load');
  KBNET.event('begin');
  KBNET.event('begin');
  await wait(80);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.test/events');
  assert.deepEqual(calls[0].body, { events: [{ name: 'load', lang: 'de', tier: 'phone' }, { name: 'begin', lang: 'de', tier: 'phone' }] });
});

test('board asks for the given day', async () => {
  const { KBNET, calls } = load({ fetchImpl: () => json(200, { day: '2026-12-05', entries: [] }) });
  const r = await KBNET.board('2026-12-05');
  assert.equal(r.status, 200);
  assert.equal(calls[0].url, 'https://api.test/board?day=2026-12-05');
});

test('posting sends the chosen country, and none when there is none', async () => {
  const { KBNET, calls } = load({ fetchImpl: () => json(201, { id: 1, rank: 1 }) });
  await KBNET.post(walk, 'Anna', 'PL');
  assert.equal(calls[0].body.country, 'PL');
  await KBNET.post(walk, 'Anna', '');
  assert.equal('country' in calls[1].body, false);
});

// The end screen's offline jump check must agree with the server's (walk-spiel-server src/walk.js).
test('walkJumped matches the server on known walks', () => {
  const a = html.indexOf("const WALK_LANDS="), b = html.indexOf('\n', html.indexOf('function walkJumped', a));
  const walkJumped = new Function(`${html.slice(a, b)}\nreturn walkJumped;`)();
  assert.equal(walkJumped('674532641'), false); // 9 crossings on foot
  assert.equal(walkJumped('67453261'), true);
  assert.equal(walkJumped('1234567'), true); // all seven in seven always needs a jump
  assert.equal(walkJumped('16'), true);
  assert.equal(walkJumped('5214763'), true);
});

test('a blocked /events request pauses only events: the board still loads and posting still works', async () => {
  const { KBNET, calls } = load({
    fetchImpl: (url) => {
      if (url.endsWith('/events')) throw new TypeError('Failed to fetch'); // e.g. an ad blocker
      if (url.includes('/board')) return json(200, { day: '2026-12-07', entries: [] });
      return json(201, { id: 1, rank: 1 });
    },
  });
  KBNET.event('load');
  await wait(80); // the batch is sent and fails
  assert.equal(calls.filter((c) => c.url.endsWith('/events')).length, 1);
  assert.equal(KBNET.up(), true);
  assert.equal(KBNET.up('result'), true);
  assert.equal(KBNET.up('events'), false);
  assert.equal((await KBNET.board()).status, 200);
  assert.equal((await KBNET.post(walk, 'Anna')).status, 201);
  KBNET.event('begin');
  await wait(80);
  assert.equal(calls.filter((c) => c.url.endsWith('/events')).length, 1, 'no more events while paused');
});

test('a failed /board pauses the board, not posting', async () => {
  const { KBNET } = load({ fetchImpl: (url) => (url.includes('/board') ? json(500, { error: 'unavailable', quota: false }) : json(201, { id: 1, rank: 1 })) });
  assert.equal(await KBNET.board(), null);
  assert.equal(KBNET.up('board'), false);
  assert.equal(KBNET.up('result'), true);
  assert.equal((await KBNET.post(walk)).status, 201);
});

test('?ref= goes with every event of the visit, is never stored, and leaves the address', async () => {
  const { KBNET, calls, storage, replaced } = load({ search: '?ref=ig-20261213-door13&xmas=1' });
  KBNET.event('load');
  KBNET.event('card_shared');
  await wait(80);
  assert.deepEqual(calls[0].body.events.map((e) => e.ref), ['ig-20261213-door13', 'ig-20261213-door13']);
  assert.equal(storage.size, 0);
  assert.deepEqual(replaced, ['/?xmas=1']);
});

test('a malformed ?ref= is dropped, and events go without one', async () => {
  for (const bad of ['?ref=Hello%20World', '?ref=' + 'a'.repeat(41), '?ref=<script>']) {
    const { KBNET, calls } = load({ search: bad });
    KBNET.event('load');
    await wait(80);
    assert.equal('ref' in calls[0].body.events[0], false, bad);
  }
});
