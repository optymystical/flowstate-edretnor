# UI changes

New or changed UI in this module, newest first, for the UI designer. (The designer is working on the core system for now; this list is kept
so module UI can be handed over later.)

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
