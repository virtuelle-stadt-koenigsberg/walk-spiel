# Königsberg 1736

A 3D browser walk through Königsberg in 1736 built around Euler's seven-bridges puzzle. Made by the Königsberger Brückeninstitut (KBI MTÜ).

- Live site: https://1736.koenigsberg.city (GitHub Pages, deployed from `main`)
- Code map, known bugs and manual test checklist: `HANDOFF.md`
- Design doc, for humans: https://claude.ai/artifact/XQ2synYeCW3XnbDeDSvQoA (this file holds the rules that matter for code)

## Team and workflow

- The team is Gabriel (owner) and Claude. Gabriel reviews and merges every change.
- One branch and one small pull request per task. Never push to `main`: it is the live site.
- A refactor PR changes structure only. Behaviour stays the same.
- Before opening a PR, run the tests and the manual checklist in `HANDOFF.md`.
- When something is unclear, or a rule below conflicts with the task, stop and ask Gabriel. Don't assume.
- Never commit secrets. The City Hall signing key lives only in Cloudflare secrets.

## Rules that never bend

**Setting**
- Königsberg in 1736 only. No era switch, no other cities.
- Modern holidays get a 1736 story. The real-world reason appears only on the result card.
- Historical characters' lines stay labelled "An imagined conversation".
- The aiming reticle is minimalist. The Freiheitsfluggerät keeps an original look, with only a minimal nod to its anime inspiration.

**Languages**
- Every player-facing string exists in all eight languages: `en`, `de`, `fr`, `pl`, `ru`, `zh-Hant`, `ja`, `ko`.
- Use the existing `t()` lookup and its fallback chain. Touch-screen wording uses the `_t` suffix.

**No revenue**
- No ads, purchases, paywalls or ad-network trackers.

**Königsberger Thaler (KBT)**
- KBT never touches the financial system. It can't be bought, sold or cashed out, ever.
- No transfers between players in 2027.
- Only the server writes awards, after checking a result. The client never does.
- Nothing bought with KBT changes the daily puzzle's leaderboard.
- Daily earning cap: 10 KBT. 1 KBT = 24 Groschen.
- Citizen dues are paid in euros, outside the game.

**Privacy and children**
- No cookies. Never store IP addresses.
- Each player is a random ID created on the device. No email, no password.
- The server suggests a country from the request header. The player can change it.
- Players choose their own names, stored in their passport file. Public boards run names through a word filter in all eight languages, show "Wanderer" plus a number for flagged names, and let Gabriel hide a name.
- No chat. Challenge titles are visible only to people with the link.
- Ask Gabriel before adding any new data field. KBI's data protection officer signs off.

**Fair play**
- Nothing earned changes the daily puzzle's leaderboard.
- Top entries need a ghost that replays to the same bridge sequence.

## Architecture

- **Client:** static files on GitHub Pages. The game must stay playable when the server is down.
- **Server:** Cloudflare Workers + D1, free plan. Daily limits reset at 00:00 UTC, so handle quota errors without breaking play.
- **Endpoints:** `POST /result`, `GET /board`, `POST /ghost`, `GET /ghost/{id}`, `POST /challenge`, `GET /challenge/{code}`, `POST /events`, `GET /ledger/{player_id}`, `POST /spend`.
- **Thaler ledger:** one row per award or payment (entry id, player id, amount, reason, reference, time, signature). Receipts are signed with City Hall's key; the public key ships with the game.
- **Daily puzzle:** a pre-generated list of a year's puzzles, kept in the repo for review. The puzzle number follows the player's local date.
- **Sharing:** the native share sheet on phones, copy text elsewhere. Share and download are blocked inside the claude.ai frame; test on the live domain.

## Current priorities

1. Advent doors, one per day through 24 December 2026. Doors stay open after their day.
2. Split `index.html` into separate files without changing behaviour, and add a smoke test.
3. The Cloudflare server: results, boards, tracking events.
4. The Thaler ledger, live by 3 January 2027.
5. Daily Bridge Notice, result cards, challenge links with ghosts, passport file, earned flying quest.

## Key dates

| Date | What |
| --- | --- |
| 1–24 Dec 2026 | Advent doors |
| 21 Dec 2026, 20:50 UTC | Winter season starts; Virtual University event |
| 3 Jan 2027 | Genesis Day: Thaler ledger opens; Advent Groschen convert to KBT |
| 27 Jan 2027 | e Day |
| 20 Mar 2027, 20:25 UTC | Spring season starts |
