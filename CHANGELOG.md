# Changelog

## 0.13.2
- **The Pilgrim's Door panels have player-facing text.** The Round 2 journal's temple page now describes all seven carvings as the players
  see them (lettered A–G in the order they stand, no captions), ready to read out or paste onto the plinths, with the answer key
  (E, B, G, F, A, D; C is the decoy; F glows in Step 2).

## 0.13.1
- **Festival contest cards fit the chat sidebar.** The tables had one column per contestant, so long names broke letter by letter. Each
  contestant is now a row and each round (or room) a narrow column: best-of-3 cards mark who took each round and the rounds won, the Hall of
  Fears shows each room's number on top with a struck-through red roll where someone fled, and the damage and protection trials highlight
  the winner.

## 0.13.0
- **Fixed: the Heartstone (and the other Round 1 gimmicks) took full damage.** The rune's reduction was announced but the system's damage
  still landed in full. After every hit, the GM's client now checks what the projectile was left with and puts back anything its gimmick
  (the Heartstone's rune, the Geode's shell, the Wardwing's Flit and Ward, the Mirror Plate's ward, Snapshot, the Splitter) should have stopped.
- **Round 1 is about 30% harder** (playtest: 20–33% too easy). Health of every launch except the Heartstone and the Festival Lantern goes up
  by about 30% (Ironheart 65 per shooter, Hailshot 16, Skyglass 13, Snapshot 10 per member, Geode 26 and shell 32, Wardwing 7 and Ward 20,
  Veiled Wisp, Splitter, Twin Flight, Smoke Gourd and Mirror Plate 20, shards 7, Gale Kite 13, Mirror Plate ward 13, breaker shots 7). The
  Heartstone stays at 75 per shooter: working properly, it's already much harder than it played.

## 0.12.3
- **Fixed: the Festival Lantern ignored its protection.** *Shots land* took the breaker shots' total straight off its health, so temp HP
  (Bloom), Wards, Shields and armor on it did nothing. Each shot now goes through the system's own damage, one at a time, and the card says
  what the Lantern actually lost.

## 0.12.2
- **The Festival Activities panel** scrolls (a fixed, resizable height) and is laid out in rows: each activity's name and test on the
  left, an Open / Ask / Closed button group on the right, coloured by the current setting.

## 0.12.1
- **Nine fixed spreads** for the fortune-teller, one per festival thread: the city's future, the cult, the king, the Final, the rivals, the
  College and the officials, the missing, the old faith, and the Royal Guard's run. Each has her three lines and what they point to (for
  the GM); a read card's whisper now carries both.

## 0.12.0
- **The fortune-teller** (a marker on her tent): a player asks any question and pays 20 shards; the GM gets the question and deals three
  cards (a fixed spread, or any three); the player reads them in order with Spot at DC 5, 10 and 15, and a miss ends the reading. Each
  result is whispered to the GM with the card's meaning. No prize; the GM says what a read card shows.
- **Her deck:** twenty cards, one per Mental domain (ten Dream, ten Nightmare), each with a short, vague meaning; one fixed spread (Dark,
  Below, Fortune) for any question about the tournament, the festival, the city's future or the king. The festival journal gains
  *Appendix: the fortune-teller*.
- The map's "Fortune-Teller" label is gone (her marker carries the name).

## 0.11.3
- **Festival markers sit on their props** (the post, the lantern booth, the maze, the throwers' platform, the gallery, the bell, the stage,
  the judges' table, the spire, the Hall's tent), and each names its test: "The Bell Snatch (Initiative)", with "Ask the GM" or "Closed"
  under it. The activities' painted names are gone from the map (the markers carry them); the fortune-teller keeps hers.
- A running trial's marker steps aside, so the Breaking Post's token can stand on its spot.

## 0.11.2
- **Fixed: tokens the module makes were invisible on imported scenes.** In Foundry v14 an imported scene's level gets a fresh id, but a
  token made from an actor defaults to the level `defaultLevel0000`, which those scenes don't have. Every token the module creates (the
  shop tokens, Round 1's launches, Round 3's waves, the Breaking Post) now goes on its scene's own level (`scripts/levels.mjs`), and shop
  tokens already stranded on a missing level are moved onto the real one when a GM opens the world.

## 0.11.1
- **Needs Flow State 0.109.0 or later.** Festival prizes are the system's own Festival Token for each kind (Damage and Protection
  included, so the Anvil and Bulwark Tokens work from the first use); the activities read results straight from the system's rolls.

## 0.11.0
- **Festival activities are automated** (`scripts/festival.mjs`): each has a clickable marker on the Festival Market. A player clicks it and
  the module runs the contest with the system's own rolls, then pays the prize (50 shards and the activity's Festival Token, once per
  character; a Commons Cup point for a cut team).
  - Checks and accuracy: the character and two regulars rolling d12s, best of 3 rounds.
  - **The Hall of Old Fears:** rooms needing 10, 15, 20, 25 and 30; two regulars roll d30s; the last one in wins.
  - **The Breaking Post** (new, damage) and **the Barrage** (new, protection): one round of combat on the market scene, against two
    regulars' totals from a fixed band (5d20 dealt; 6d10 taken).
- **The Festival Activities panel** (new macro): each activity Open, Ask (the GM is asked each time) or Closed, a switch for the whole
  festival, and the Commons Cup (the party cut or not, and its points). Right-click a marker to cycle it.
- **Cut:** the Drinking Horn and the Arm-Wrestling Table (stat checks). The fortune-teller stays as a story scene with no contest for now.
- **The market scene** is re-laid in the south: the Breaking Post, the Lantern Hunt booth, the Hedge Maze, and the Barrage beside the
  fountain. New actor and token: *The Breaking Post*.
- The module now uses a socket (players ask the GM's client to run trials and approve entries).

## 0.10.3
- **Shop tokens:** one Festival Market token (in the aisle between the stalls) instead of two; the smith's moved off the "Uncommon rack"
  label; shop names always shown. A market scene laid out by an earlier version has its shop tokens moved once (and the extra market token
  removed); after that the module only adds missing ones, so a shop the GM moves stays put.

## 0.10.2
- The shop tokens are placed on a Festival Market scene imported with 0.10.0 too (the spots are built into the module), and the console
  says how many were placed.
- The Round 3: Rail Panel macro's icon was missing in v14; it uses the Halberdier token now.

## 0.10.1
- **Shop tokens** are placed on the Festival Market by the module (after import, whenever a GM opens the world, and with Setup and
  Market Morning) instead of being baked into the scene: Foundry v14's import dropped them. Tokens already there aren't doubled.

## 0.10.0
- **Needs Flow State 0.107.0 or later** (objects and shops).
- **The Festival Market** (new scene): Edretnor's town square during the festival, with the smith, the jeweler, the apothecary and the
  Watch post along the north side, the market stalls, the fountain, and the square's festival activities (the shooting gallery,
  arm-wrestling, the drinking horn, the bell snatch, the crier's stage, the masquerade judges, the climbing spire, the fortune-teller and
  the Hall of Old Fears), each marked with a Region for later.
- **Shops** (system Shop actors, with tokens on the scene; players double-click to trade): *The Festival Market* (orders anything Common
  up to Grade 20; ammunition always in stock), *The Smith* (the Uncommon rack; regrades and repairs Common and Uncommon gear up to
  Grade 20), *The Jeweler*, *The Apothecary* (Greater potions on show, by commission) and *The Watch Quartermaster* (closed until the
  third Round 3 Scout result). New shop tokens.
- **Market Morning** now stocks the shops instead of whispering a list: the smith's rack (4 draws, no repeats, Grade 5), the jeweler's
  1d3 gems and the apothecary's potions. The Setup macro does it for Day 1. The market tables name their catalog items, through new
  inner tables (*The Market: stock*), so a shop's own Restock button works too.
- **Import** also switches shop prices to the Market formula.
- **Round 1 projectiles are objects** (the system's Object tick): no Pain Threshold, never Unconscious or Prone, not living. The Wardwing
  stays living. The module's own guard now only keeps projectiles from going Dormant (and the Wardwing out of Unconscious and Prone).
- **Journals:** every journal is in the run-book layout (1. At a glance, 2. Before the session, then running it, how it ends, and
  appendices), with read-aloud, GM-note and In Foundry boxes. *Start Here* is now Markdown like the rest. The festival journal gains a
  page on the market and its shops.
- **Fixed:** scene thumbnails and background colour were lost to a comment since 0.4.1.

## 0.9.0
- **Round 1 re-tuned** from the first full playtest (the Friday party): values raised (several at 8+, which a d15 can't crit), health
  re-fitted so the whole party succeeds about 70–90% of the time, ramping up across the ten, and scaled to the party (most launches:
  per shooter × (party − 1)). The Fieldstone is gone; the Ironheart opens.
- **Drawn slots:** slots 4 and 8 draw from a combat pool (Wardwing, Veiled Wisp, and the new Splitter and Gale Kite); slots 5 and 7 from a
  support pool (the new Twin Flight, Smoke Gourd and Mirror Plate, and the reworked Festival Lantern, now under a breaker volley each
  round). The Setup macro and the panel's *Draw a new run* roll them. New tokens for the six new projectiles.
- **Pacing:** a launch every round (no off-turn). Projectiles appear 10 ft up and cross the field one step per turn, so Mark, Palisade and
  the like trigger as they move; anything still up at the far side is a miss.
- **Projectiles never fall Unconscious or Prone** (until the core system treats fixed-dodge targets as objects).
- **Panel:** party size (counted from the combat, or set by hand), cut line (default 7), and the result tells you whether the party
  advances against it.
- **Scouting:** the Round 1 twists table covers the new line-up, with entries for the drawn launches.
- **Journals:** the Round 1 journal is rewritten in the new run-book layout (numbered steps, read-aloud and GM-note boxes, an appendix of
  launches). Journal callout styles added (`styles/edretnor.css`); UI changes are listed in `UI-CHANGES.md`.

## 0.8.0
- The tournament is an elimination: 64 teams, cut to 16, 8 and 4, with a round on each festival day. Round 1 (the Projectile Shoot)
  moves to Day 1; **Round 2: the City Hunt** is new (Day 2, six sites around Edretnor, one with a lore-only temple puzzle, the Pilgrim's
  Door); the Protection Run becomes Round 3 (Day 3); the Conservatory is the Final (Day 4), decided by the end scene.
- Festival journal rewritten: teams drawn by lot at registration, the party acting together in four time blocks a day, the mystery's
  leads with time windows, the Commons Cup for cut teams (scored on festival activities, its final in the square), the rivals' fates
  through the bracket, and Scout results for each round.
- Round 3: the rider is clipped to a rail instead of a conveyor: pulled 20 ft a round but free to act, stepping up to 10 ft to either
  side. The panel (now **Round 3: Rail Panel**) allows the sideways step, records the result against the 70-yard cut, and the journal
  has the re-simulated odds.
- Round 1: the off-turn runs as one beat; the panel records how many rounds the Heartstone took (the tiebreak on a 6) and says whether
  the party advances.
- The Final: the Glass Orchid gets a tell that needs no roll; notes on the session break and the rival domes. The audience's first
  condition is now "cut before the Final."

## 0.7.0
- The four Omens (both Gloamhounds, the Burgeon, the Bloomrot) are now Bestiary creatures: each has its Wonderborn Ancestry with the
  Omen Background, so Wonderborn, its lineage tree and its Wonder's tree come in free at Tier 3 beside its Domain, its Patron is its own
  Wonder, and the system automates them (natural attacks on the Action List, Allure/Dread, Regrowth, Ripen, Light Eater...). Their
  biographies keep only tactics and encounter notes. Needs Flow State 0.103.0. Re-import the Adventure to update a world.
- The NPC builder stores an Ancestry's Background and a Patron, and knows the Size 6 and 7 token sizes.

## 0.6.3
- Round 2 panel: the yards shown and recorded come from the token's saved position, not its on-screen one (which can lag while a move animates).

## 0.6.2
- Round 2 journal: the simulation table now uses the final statblocks' numbers (Mental 62% / 76%, Brace tank 25% / 38%, Mage 6% / 19%).

## 0.6.1
- Fixed: every NPC arrived at 0 HP (dead and prone). The actors now store their current HP and Energy at full; an Adventure import
  fills missing values with 0, so the system's own "start at full" never ran for them.

## 0.6.0
- **Round 2: Conveyor Panel** macro (scripts/round2.mjs): fasten the protected ally, and at the start of every round the conveyor carries
  them to 20 ft × the round; the waves come out of their pens on rounds 3, 6 and 9 and Blackwell on 13 (pen doors open, tokens join the
  combat); Force can't move the ally while fastened; records the yards and damage taken against the rivals. Round 2 journal: a
  "Running it in Foundry" page.
- The crawl: the town square draws a surface event in every phase (with its Phase 1 description) and refreshes like any tile;
  Town Hall after Phase 1 draws nothing and is yours to describe.
- Every NPC carries `flags.flowstate-edretnor.key` so the panels find their actors.

## 0.5.1
- Round 1's gimmicks are automated (scripts/round1.mjs, which adjusts the projectile's HP change after the system posts the hit's damage):
  Wardwing's Flit and Ward 15 per turn, the Geode's shell (Limit 20 Physical / 7 other), the Heartstone's rune (rerolled each turn,
  wrong category ×0.25) and its 3 rounds, and Snapshot (gone at the end of its turn; the active character's damage doesn't count).
  The panel gains **Shots land** (3d10 per breaker shot still up, off the Lantern) and **Reveal** (the Veiled Wisp).
- Wardwing, Snapshot, the Geode and the Heartstone have linked tokens (their state lives on the actor; launching resets them).

## 0.5.0
- Round 1's projectiles (11 actors in *Round 1: Projectiles*): the ten launches plus the Lantern's breaker shot, each with the
  system's fixed dodge set to its value and its exact health, and a token in the pinned style (a neutral stone ring, since projectiles
  have no Archetype). Their biographies carry what stays by hand (Wardwing's Ward and Flit, the Geode's shell, the Heartstone's rune).
- **Round 1: Launch Panel** macro: launches each projectile into the flight lane (all 10 Hailshot pebbles, the Veiled Wisp hidden,
  breaker shots one at a time), records got it or missed, clears the lane and keeps the score against the rivals.
- Round 1 journal: a "Running it in Foundry" page.
- Needs Flow State 0.99.0 (fixed dodge).

## 0.4.2
- Conservatory lighting: only the Dawn wing is pitch black now. The Mistworks and the Cold Cellar have dim working light from the
  start (their puzzles need sight), each Seed Vault has a dim glow so a player can see their own plant, and the rotunda's emergency
  glow reaches the gear lockers. The facet macro still lights Dawn's sun-lamps and the Core's facets.

## 0.4.1
- Fixed: on the three round scenes the walls, doors, lights and regions sat up and left of the art (the scene padding shifted the
  canvas but not their coordinates). Scenes now have no padding.
- The crawl's fog is a little darker (70%).

## 0.4.0
- Scenes (4), rendered by the project's battlemap renderer (dev/maps/*.py): Round 1's field (contestant line, the 20–30 ft flight
  lane, launchers, stands), Round 2's 300 ft conveyor track (yard posts, wave pens with doors, Blackwell's mark), the Clockwork
  Conservatory (rotunda, five glass Seed Vaults, the four wings; walls and doors; starts dark, with each facet's lights hidden until
  lit) and the Edretnor crawl map (11×11 tiles, nothing secret drawn). Regions mark the rounds' key areas. Each scene links its journal.
- Journals (7): Start Here, the festival (Days 1–3), one per round, the crawl, and After the Escape (the audience, the wishes and the
  ten hooks). Written in Markdown (src/journal/md/), with links to the actors and tables.
- Macros (4) and their runtime code: **Edretnor Setup** (rolls the Conservatory's variants, generates a new crawl map, stocks the
  Day 1 market, writes it all to an "Edretnor: This Run" journal), **Market Morning**, **Conservatory: Light a Facet**, and the
  **Crawl Panel** (the map with fog and labels on the scene, the clock and phases, hourly refresh, circles activating and the Guard's
  culls, quick and full searches, heavy blockages, the convoy and civilians delivered). The crawl's rules are plain functions in
  scripts/crawl-rules.mjs.
- Roll tables carry a `flags.flowstate-edretnor.key` so the macros find them even if renamed.

## 0.3.0
- Roll tables (60). The crawl: a surface event, wilderness and search-find table per phase, each drawing its category's table for
  that phase automatically (each holds only the entries the phase allows), plus the loot tables and the Rare table. The festival:
  the Uncommon rack, the affix gems and the Round 1 twists. Round 3: the seven Conservatory variant tables.
- Results link the actors and the system's potions, Icons and affix gems (drag them from the chat card), and roll counts, shards and
  sub-rolls inline when drawn. Tables that can't repeat (the rack, the twists, the Seed Vault plants) draw without replacement.

## 0.2.0
- Actors (24): the 10 Round 2 opponents (locals, staff, King's Guard, Blackwell), the 10 crawl NPCs (Maw cell, Edretnor Guard, townsfolk, bandit, old soldier, wounded contestant) and the 4 Omens (Gloamhound rite-born and grown, Burgeon, Bloomrot).
- Gear links to the system catalog; Wonder trees and Icon Tenets are real so Modes and Tenets automate. Abilities the system doesn't have yet (Bestiary ancestries, natural attacks) are written in each biography.

## 0.1.1
- The first time a GM opens a world with the module enabled, it offers to open the Adventure's import window (asked once).
- `api.openImporter()` opens it again any time.

## 0.1.0
- Module skeleton: the Adventure pack with its folders and the Start Here journal.
- Importing the Adventure sets the world to Shards (100 starting purse), 45 stat points and Common Grade 3 starting gear.
- Tokens for every Round 2, crawl and Omen actor (assets/tokens).
