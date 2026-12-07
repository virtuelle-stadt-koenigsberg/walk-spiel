# Königsberg 1736 — handoff

Written by Claude (Cowork) on 30 Nov 2026, for the move to Claude Code. Anything I could not check is marked **unverified**.

## 1. Version

| | |
| --- | --- |
| Iteration | Artifact version **76** (the request says 67 iterations; the artifact counter says 76 — count them as you like) |
| Date | 30 Nov 2026 |
| Artifact | https://claude.ai/artifact/NtvWs2WTgNqwirybT7XRnD, version id `1795988051-1426` |
| Last changes | v72 Schloss gate, road links, solid cargo · v73–76 Dom west front, plan and portal · v74 solid earthworks |

**Files I produce**

| File | Size | Notes |
| --- | --- | --- |
| `index.htm` | 560,129 bytes, md5 `0c7ec950a5f076c0c4a57b5f958bf636` | The whole game in one file. Built from my source by adding the doctype/charset/viewport prefix and a closing `</html>`. |

The site root also holds files I do not build: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `site.webmanifest`, `og-image.jpg`. Sizes **unverified**.

**Match with `main`: unverified.** I have never had access to the GitHub repo. Gabriel uploads `index.htm` by hand. Note the name: I deliver `index.htm`; `CLAUDE.md` says `index.html`. Check which one the repo serves.

## 2. Map of index.htm

Line numbers are for `index.htm` v76 and will drift. The main script has its own contents list in a comment near line 865.

| Lines | Section |
| --- | --- |
| 1–35 | Head: title, meta, Open Graph, icons, Google Fonts |
| 36–257 | CSS (`.lite` = phone tier, `.rich` = desktop/tablet tier) |
| 258–323 | HTML: intro panel, HUD (tally pill, menu, panel, map, place label, gas/horse UI, talk box) |
| 324–416 | **Geography constants** (first script, global): `CH` river channels, `KNEIP_EXT`, `STREETS`, `WALL`, `GATES`, `MARKETS`, `MKT` |
| 409–812 | **Translation tables**: `WALLI18N`, `LANGS`, `I18N`, `MUS`, `HOR`, `FAM` (dialogue), `LM2`, `GEARI`, `GHELP`, `EULER_PRE`, `FLY7`, `LOADI18N`; then `t()`, `setLang()` |
| 813–859 | **Loading map**: animated parchment map; `KB_MAP_EMBED` (WebP data URI of the city map) |
| 861 | three.js r128 from cdnjs |
| 862–3205 | Main script, inside `DOMContentLoaded` (its consts are **not** global) |
| 892–943 | Geography helpers: `groundH`, `sdWater`, `SSEG`, `onSeg`, `region()`, bridges `BR`, `LANDMARKS` |
| 944–1256 | **3D engine**: renderer, sky, lights, procedural textures (`tex`, `bricks`, `weather`, `deriveMaps`), `addMesh`, `wbox`, `roofAt` |
| 1257–1955 | **World building**: ground, water, paving and kerbs, houses, markets, bridges, landmarks (Dom ~1490, Schloss ~1550), doors, city walls and earthworks, ships, docks, windmills, birds |
| 1960–2047 | Player and the nutcracker toy style |
| 2048–2218 | Citizens, soldiers, porters (`npcUpdate`) |
| 2219–2349 | **Horse**, mounted patrols, Frederick's escort |
| 2350–2427 | **Characters and dialogue**: Euler, Kant, Frederick (`FAMOUS`); lines live in `FAM` |
| 1385–1452 | **Markets and statues**: stalls, bronze statues of Goldbach, Newton, Leibniz, Fahrenheit, Bernoulli, du Châtelet |
| ~2390–2460 | Collision: `SOLIDS`, `surfaceAt`, `canStand`, `inBounds`, `bodyPen` (**unverified** exact lines) |
| 2428–2702 | **Freiheitsfluggerät**: hooks, gas, braced landing, swimming, sound effects (`GSFX`) |
| 2703–2781 | Rich tier: post effects (AO, sun glow, haze), smoke, flags, washing, soundscape |
| 2782 | **KBI links**: `APPLY_URL='https://www.kb.institute/'` (placeholder). LinkedIn link in the HUD credit and in the solved card |
| 2784–2818 | **Bridge tally and Euler logic**: `counts`, `crossed()`, `trackBridges()`, `updateHUD()` (endings) |
| 2819–2832 | Place label |
| 2833–2953 | **Music** (synthesised, no files) |
| 2954–3033 | **HUD and map**: language hook, minimap |
| 3034–3088 | **Player controls**: keyboard, mouse, touch stick |
| 3089–3205 | Static-mesh batching, frame loop, `window.__kb` debug handle |

**Streets (Dec 2026):** after Merian's engraving of Königsberg, streets are narrow and dense: main streets `hw:4` (8 m), side streets `hw:3`, generated lanes `hw:2.5, lane:1` (clipped around water, landmarks and markets; the Lomse east of the channel is left as fields), the Vorstädtische Langgasse `hw:7`, the Schlossplatz `hw:14`. In the Altstadt, the Löbenicht, the Kneiphof and the Vorstadt (all but the Langgasse) the streets bend and the lanes (`alt:1`) are drawn by hand, crooked as in the engraving; gate ends and bridge ends are unchanged. Along any bent street (Altstadt, ring road, riverfront) the front-row houses turn to face it; a turned house keeps its world bounds in `hx,hz` and its own half sizes and heading in `lx,lz,c,s`, which `boxHit` (walking, standing, hooks) and the map use. A square house that would cut into a turned one is left out. The front row of houses moves up to about 0.8 m from the paving, unless that would touch another street, a landmark, a market, a bridgehead (4 m), the river or a house. Patrols, squads and the Crown Prince ride on streets with `hw` 4–6 (4–7 for the prince).

## 3. Dependencies

| What | Version | Loaded from |
| --- | --- | --- |
| three.js | r128 | `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` (deferred) |
| Fonts | Cormorant Garamond, Jost, Noto Serif TC, Noto Serif JP, Noto Serif KR | Google Fonts CSS2 |
| Textures | — | Drawn on canvas at load; none are files |
| Music and sound | — | Web Audio, synthesised; no audio files |
| City map | WebP | Embedded data URI `KB_MAP_EMBED` (regenerate it after map changes, or the loading screen shows the old plan) |
| Icons, manifest, og-image | — | Site root (see §1) |

## 4. Data and state

- **localStorage:** `kb1736-lang` (language), `kb1736-time` and `kb1736-landing` (settings), `kb1736-player` (random ID, made on the first post), `kb1736-passport` (`{name, country}` from the last post, so the end screen asks for a name only once). No cookies.
- **Flags:** `flags/xx.svg`, flag-icons 7.6.0 (MIT, see `flags/LICENSE`), the same 250 codes as the server's `src/countries.js`. Loaded only when shown.
- **Coordinates:** 1 unit = 1 m. +x east, +z south, +y up. North is −z.
- **Districts** (`region(x,z)`): `K` Kneiphof, `N` Altstadt & Löbenicht (north bank), `S` Vorstadt (south bank), `L` Lomse.
- **Bridges** (`BR`, index 0–6 = I–VII), each with a KBI directorate:

| # | Name | Directorate | Joins |
| --- | --- | --- | --- |
| I | Hohe Brücke | Strategy | Lomse – Vorstadt |
| II | Holzbrücke | Administration | Löbenicht – Lomse |
| III | Honigbrücke | Communication | Kneiphof – Lomse |
| IV | Köttelbrücke | Innovation | Kneiphof – Vorstadt |
| V | Grüne Brücke | Education | Kneiphof – Vorstadt |
| VI | Krämerbrücke | Collaboration | Kneiphof – Altstadt |
| VII | Schmiedebrücke | Operations | Kneiphof – Altstadt |

- **Crossing rule:** a crossing counts when you leave a bridge on the opposite end from where you entered, within the last 12 m.
- **Endings** (`updateHUD`): `eStart`, `eProg(n)`, `eBroken(bridge)` (a bridge crossed twice), `eAll7` (solved: all seven in exactly 7 crossings, shows the KBI apply/follow links), `eAll8`, `eAllN(n)`. Flying over the river has its own lines in `FLY7`.
- **Random seeds:** layout uses `R.seed()` per stage (10001 houses, 10002 landmarks, 10003 people, 10004 horses) and per lot, so a map edit only changes things near it. Textures use a separate stream. Don't reorder `R()` calls carelessly.

## 5. Translations

- **Lookup:** `t(k)`. On touch screens it first tries `k+'_t'`. `tRaw(k)` checks `I18N[LANG]`, then `MUS`, `HOR`, `FAM`, `GEARI`, `LOADI18N` in `LANG`, then the same tables in English.
- At load, `LM2` is merged into `I18N[*].lm` and `GHELP` into `GEARI`. `WALLI18N` and `MKT` are read directly, with English as the fallback.
- Some values are functions, e.g. `eProg(n)`.
- **Add a string:** add the key to one table in the chain, in all eight languages (`en de fr pl ru zh-Hant ja ko`). Add a `_t` variant if the touch wording differs. Use `data-i18n="key"` in HTML or `t('key')` in code. Live text that must change with the language registers a function in `LANG_HOOKS`.
- **Add a language:** add it to `LANGS` and to every table above, extend the browser-language guess near `let LANG`, the title map in `applyStatic()`, Open Graph locales, and fonts if the script needs one. Korean text uses mixed Hangul and Hanja, by design.

## 6. Advent

Added in Claude Code on 30 Nov 2026 (Door 1).

- **Calendar:** menu → "Advent calendar" opens a parchment card with 24 doors. Door *n* opens on *n* December 2026 in the player's local date and stays open after. Before 1 December all doors are closed and the card says when the first opens.
- **In the city:** every open door has a lantern at its place and a gold star on the map. Walking within 9 m of it opens its card once per session; walking 25 m away closes it. A toast names the newest open door about 5 s after Begin.
- **No storage:** which doors are open follows from the date alone. No localStorage key, no Groschen yet (Advent Groschen → KBT needs the server; not built).
- **Code:** `ADVENT_DOORS`, `ADVENT` (strings, in `T_CHAIN`), `ADVENT_NOW`, `adventOpen()` in the first script; `ADV` (lanterns, card, `tick()`, `drawStars()`) just before `window.__kb`.
- **Add a door:** push `{n,x,z,lx,lz}` to `ADVENT_DOORS` (`x,z` = trigger point, `lx,lz` = lantern) and add `adv{n}T`, `adv{n}P`, `adv{n}S` (title, place, story) to `ADVENT` in all eight languages. A day whose door is missing shows as a closed door.
- **Test another date:** `__kb.advent.setDate('2026-12-05T09:00')` in the console. Lanterns follow the date; the greeting and walk-up card reset.
- **Doors built:** all 24. The story threads Euler's reasoning through the month: counting bridges per land (3, 8, 10, 13, 21), pairs in and out (5, 7), one start and one end (15), the conclusion (22, 23), the eighth bridge (17, 24).
  - 1 — the Dom's west portal, Kneiphof (eve of the first Sunday of Advent, 1 Dec 1736 was a Saturday).
  - 2 — the Altstadt Church's tower door (first Sunday of Advent, 2 Dec 1736; asks which bridge the player crossed from Door 1).
  - 3 — the old Löbenicht Town Hall (Stadtkämmerei) on the Löbenicht Market (Monday 3 Dec 1736; the 1724 union of the three towns, and a first hint at Euler's counting: three bridges touch the north bank).
  - 4 — the Exchange's arcade by the Green Bridge, Kneiphof (Tuesday 4 Dec 1736; a merchant draws the city as four dots and seven lines, Euler's abstraction).
  - 5 — the castle's main gate on the Schlossplatz (Wednesday 5 Dec 1736; the 1701 coronation, and a guard's riddle: every time you go onto an island you must come off it again).
  - 6 — the grain warehouses (Speicher) on the Lastadie quay (Thursday 6 Dec 1736, St Nicholas, patron of seafarers; a breather: the boy from Door 5 traces four dots and seven lines, no new hint).
  - 7 — the University's gate on the Collegium Platz, Kneiphof (Friday 7 Dec 1736; young Immanuel Kant, 12, reads a chalked line: a land you only pass through needs its bridges in pairs).
  - 8 — the Lomse end of the Honey Bridge (Saturday 8 Dec 1736; a carter counts three bridges off the Lomse, like the north bank: an odd number again).
  - 9 — the Steindamm church's tower door, in the lane on its west side (second Sunday of Advent, 9 Dec 1736; Gospel of signs in sun, moon and stars; a breather: the boy counts stars instead of bridges).
  - 10 — the Vorstadt Langgasse, south of the Green Bridge (Monday 10 Dec 1736; Kant's father, a harness-maker, works nearby; three bridges off the south bank, odd again).
  - 11 — the Altstadt end of the Blacksmiths' Bridge (Tuesday 11 Dec 1736; smiths forge sledge runners and skates as the Pregel starts to freeze; on ice you could cross anywhere, but Euler's walker uses only the seven bridges).
  - 12 — the Sackheim church's east door (Wednesday 12 Dec 1736, halfway; a baker's gingerbread Königsberg: eat each bridge as you cross it, all seven in one walk wins the last piece; nobody has won it yet).
  - 13 — the Packhof quay on the Pregel (Thursday 13 Dec 1736; a customs clerk's private page recaps the counts: north bank 3, Lomse 3, Vorstadt 3, Kneiphof left empty).
  - 14 — the Altstadt Latin school's east door (Friday 14 Dec 1736; the schoolmaster sets the puzzle, and every boy's route leaves one bridge over).
  - 15 — the Altstadt market, by the old town hall (Stadtgericht) (Saturday 15 Dec 1736; an apple-seller: a walk has one beginning and one end, and only there may a bridge be left without a partner).
  - 16 — the Vorstadt end of the Giblets Bridge (third Sunday of Advent, 16 Dec 1736; a Danzig traveller: Mayor Ehler wrote to Euler this spring and Euler replied (real letters, March–April 1736); the answer itself is kept for later).
  - 17 — the Löbenicht end of the Wooden Bridge (Monday 17 Dec 1736; a master carpenter: give me timber for an eighth bridge and I'll make your walk possible, which is true, since an eighth bridge leaves two odd lands).
  - 18 — the Rossgarten market (Tuesday 18 Dec 1736; first snow; a girl never steps in her own tracks: the rule of the bridges; no new hint).
  - 19 — the Vorstadt end of the High Bridge (Wednesday 19 Dec 1736; the castle-gate boy and Immanuel compare counts, 3/3/3, and agree to count the Kneiphof on the shortest day).
  - 20 — the Kneiphof end of the Shopkeepers' Bridge (Thursday 20 Dec 1736; Christmas stalls; a pedlar's wooden seven-bridge puzzle keeps coming back: "it doesn't work"; no new hint).
  - 21 — the Kneiphof Town Hall, facing the Kneiphof market (Friday 21 Dec 1736, the shortest day; the two boys walk round the island and count five bridges: odd like the others).
  - 22 — the orchards on the east of the Lomse (Saturday 22 Dec 1736; the boys draw the graph in the snow, 3/3/3/5, and Immanuel concludes: at most two odd lands, we have four, so nobody can do it, not even the King).
  - 23 — the Kneiphof end of the Honey Bridge (fourth Sunday of Advent, 23 Dec 1736; the Danzig traveller returns with Euler's answer, paraphrased: if more than two lands have an odd number of bridges there is no such walk; a new geometry of what is joined to what; "We know," says Immanuel).
  - 24 — the Dom's south side, under its candlelit windows (Christmas Eve, Monday 24 Dec 1736; the eighth bridge confirmed: only two odd lands, so the walk could run from one to the other; Euler's paper printed in St Petersburg a few years later (1741); Kant's future fame; Merry Christmas).

## 7. Known bugs and rough edges

- **Phone performance: unverified.** The `PHONE` tier (near shadows, shorter view, no post effects, fewer walkers) was never measured on a real phone. All my testing used headless Chromium with SwiftShader.
- Schloss: the wing portals sit on the wings' end faces, which Gabriel found odd. Some ground-floor windows look half buried.
- Earth banks and bastions: collision now uses a height map traced from the grass meshes. I checked it by sampling heights, not by playing (**unverified in play**).
- Cargo swung by cranes and hoists is not solid. Only the crates and barrels at rest are.
- The Dom's clock belfry and spire follow a c.1900 photo, not 1736.
- Road bends: the round joints have a small cobble-texture seam.
- `LANDMARKS` dom footprint (x 95–186, z −47…−17) is wider than the new west front. Collision is per mesh, so this only affects labels and lot exclusion.
- three.js r128 bug: every InstancedMesh needs a white `instanceColor`, or the post-effects depth pass crashes. Post effects are wrapped in try/catch.
- Share and download are blocked inside the claude.ai frame. Test on the live domain.
- `APPLY_URL` is a placeholder (kb.institute home page).

## 8. Open requests (not done)

- Move the Schloss wing doors from the end faces to the long sides or the courtyard. I asked; no answer yet.
- "Difficulties climbing the mound": I fixed the wall banks and bastions, and asked whether "the mound" meant those or the castle hill. No answer yet.

## 9. Tried and rejected

- **Chromium GL flags** (`--use-angle`, `--use-gl=swiftshader`): crash. Use only `--enable-unsafe-swiftshader`.
- **`page.screenshot`:** times out. Pause the frame loop and read `canvas.toDataURL` with `preserveDrawingBuffer` in a test copy.
- **Banks along bastion faces:** their tips poked through the walls. Replaced by a level platform with a bank on its open side.
- **Mirroring bank geometry with `scale(-1)`:** reverses the winding, so faces render dark. Build the shape mirrored instead.
- **Analytic bank collision formula:** didn't match the visible slopes at corners and bastions. Replaced by the height map.
- **Round-ended (capsule) street test for paving and kerbs:** didn't match the square-ended paving that is drawn, which left gaps and missing kerbs. Replaced by rectangles plus round joints at bends.
- **One global random stream:** any edit reshuffled the whole city. Replaced by per-stage and per-lot seeds.
- **Placing a building group at the lowest ground of the whole site:** buried buildings on higher ground. Use each footprint's own ground.
- **Appending a `//` comment at the end of a one-line statement:** commented out the rest of the line and broke the script. Put comments on their own line.
- **Sticky roof grabbing while using gas, and bouncing on landing:** removed. Landing on a roof now needs the brace (T key or Land button).
- **Side doors on the Dom:** removed. The plan shows the west portal as the only way in.

## 10. Manual test checklist

Run on desktop (Chrome and Safari) and on a phone, on the live domain.

1. **Load:** the loading map animates; "Begin" enables; no console errors.
2. **Languages:** switch through all eight on the intro and in the HUD. Check the intro text, HUD, place names, bridge names, dialogue, help, gas and horse text, and the endings. On a phone, check the `_t` wording. Reload and confirm the language is remembered.
3. **Intro:** controls list matches the device (keys vs touch); music buttons work; music starts off.
4. **Walking:** WASD or stick, run, look; kerbs, banks and bastions climb smoothly; you can't pass through houses, landmarks, stalls, crates or barrels; swim out of the river.
5. **Horse:** mount and dismount (E or button); speed; tires; rests on grass.
6. **Flying:** pick up the gear at the Collegium Platz; fire hooks (Q/R or slider); reload delay; gas; brace landing (T or Land); no rebound; landing on bastion tops.
7. **Characters:** talk to Euler, Kant and Frederick, and read every line in at least English and one CJK language. Lines show "An imagined conversation".
8. **Tally:** cross each bridge, including both directions and turning back mid-bridge (must not count).
9. **Endings:** a bridge twice (`eBroken`); all seven in 7 (solved, with KBI links); all seven in 8; in more than 8; all seven by flying (`FLY7`); "Start a new walk" resets.
10. **Map:** M or the map button; labels don't overlap; the player arrow is correct.
11. **Phone:** frame rate feels smooth; the HUD auto-hides; no layout overflow in portrait or landscape.
