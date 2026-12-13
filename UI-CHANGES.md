# UI changes

New or changed UI in this module, newest first, for the UI designer. (The designer is working on the core system for now; this list is kept
so module UI can be handed over later.)

## 0.13.1 (2026-12-13)
- **Festival contest chat cards** (changed, `styles/edretnor.css` `.edr-festival` / `table.edr-score`): a muted one-line summary, then a
  score table with one row per contestant (the character's name bold) and narrow number columns (rounds, or each fear room's number);
  a round's winning roll is bold on a light green fill, a roll that fled is red and struck through, rooms after fleeing are greyed;
  the result is a bold line underneath.

## 0.12.2 (2026-12-12)
- **Festival Activities panel** relaid: 560×640 and scrolling; one row per activity (name and test, then a joined Open / Ask / Closed button
  group: green, amber, grey when selected); top and bottom bars for the festival switch, set-all, the Commons Cup and the market scene.

## 0.12.0 (2026-12-12)
- **Fortune-teller** (new): a question prompt (player), a dealing dialog (GM: a fixed-spread select and three card selects), and a reading
  window with three cards drawn in HTML (`.edr-card`: blue gradient for Dream, purple for Nightmare, gold border) and a Read button on the
  next card.

## 0.11.3 (2026-12-12)
- **Festival activity markers** moved onto their props; the label is now "<name> (<test>)", with the state ("Ask the GM", "Closed") on a
  second line. The map no longer paints the activity names.

## 0.11.0 (2026-12-12)
- **Festival activity markers** (new, `scripts/festival.mjs` `drawStations`): drawn on the canvas over the Festival Market (like the Atlas's
  labels): a dark disc with a gold centre, ringed green (Open), amber (Ask) or grey (Closed), with the activity's name under it. Clickable by
  players; right-click cycles it for the GM.
- **Festival Activities panel** (new, GM): a list of activities with Open / Ask / Closed buttons, the festival switch, the Commons Cup line.
- **Festival dialogs and chat cards** (new): an entry dialog per activity, a GM approval prompt, and result cards (`.edr-festival`, a table
  of rounds) from "The Festival".

## 0.10.0 (2026-12-12)
- **Journal callouts** (unchanged styles) are now used in every journal, not just Round 1.
- **Shop tokens** (new art, `assets/tokens/shop_*.png`): five round tokens in the monster-token frame with a gold ring, for the festival
  market's shops. The shop window itself is the core system's.
- **The Festival Market scene** (new map, `assets/scenes/festival-market.webp`): labels are painted into the art.

## 0.9.0 (2026-12-07)
- **Journal callouts** (`styles/edretnor.css`, new): three boxed styles in journal pages: *Read aloud* (parchment, serif italic), *GM note*
  (red edge) and *In Foundry* (blue edge). Written in Markdown as a blockquote opening with `**Read aloud:**`, `**GM note:**` or `**In Foundry:**`.
- **Round 1: Launch Panel** (changed): a header line with the score, party size and cut line, and buttons *Party size*, *Cut line* and
  *Draw a new run*; drawn slots are marked "(combat draw)" / "(support draw)"; new per-launch buttons *Breaker volley*, *Clear the smoke*
  and *Strip the ward*.
- **Round 1 scene** (changed): projectiles appear 10 ft up and move along the lane each turn; the Smoke Gourd trails a grey smoke circle
  (a Drawing) that moves with it.
