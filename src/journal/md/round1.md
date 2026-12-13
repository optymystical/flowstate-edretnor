## 1. At a glance
- **When:** Day 1, afternoon: the party's heat.
- **The field:** 64 teams shoot in heats; the top 16 go on to the City Hunt.
- **What happens:** ten launches fly across the field, one a round. The party destroys each one (or, for the Festival Lantern, protects it). Each launch is a point.
- **To advance:** 7 or more (set the cut on the panel; play it by ear). One short still goes through if the Heartstone broke in 2 rounds or fewer.
- **Table time:** about 60–90 minutes.
- **What it teaches:** attacks, damage types, objects, reactions, Area attacks and support.

> **In Foundry:** the *Round 1: The Projectile Shoot* scene and the **Round 1: Launch Panel** macro. Everything else is on the panel.

## 2. Before the session
1. **Draw the run.** The Setup macro draws it with everything else; or open the Launch Panel and click **Draw a new run**. Four of the ten launches come from two pools: two combat launches (slots 4 and 8) and two support launches (slots 5 and 7).
2. **Open the scene** and drag the party's tokens onto the contestant line (the south edge of the lane).
3. **Check the party size** on the panel. It counts the player characters in the combat; set it by hand if someone is sitting out.
4. **Have the Scout results ready** if the party scouted (*Days 1–4: The Festival*, Appendix: Scout results).

## 3. Running the round
> **Read aloud:** A horn sounds from the launch towers. The herald's voice carries over the crowd: "Ten launches, contestants! Break what flies, guard what we ask you to guard, and let no one say the crown's games were easy!" The first machine creaks back on its spring.

1. **Start combat** with the party and roll initiative.
2. **Top of each round, launch.** Click **Launch** on the next slot. The projectile appears at the west end of the lane, 10 ft up, with health set for the party.
3. **It flies.** At the end of every turn it moves a step east. Mark, Palisade and the like trigger as it moves. When it reaches the east end, anything still up is a miss.
4. **The party attacks it** the normal way: target it and attack. Each projectile has a fixed dodge, so the system resolves the hit, the crit and the damage.
5. **Record it.** Click **Got it** or **Missed**. That clears the lane and updates the score.
6. **Next round,** launch the next one. There's no off-turn: Energy is the budget, so watch who's spending it.

> **GM note:** Snapshot is the exception: launch it mid-turn, not at the top of a round. It falls when that turn ends.

**What runs itself** (each adjustment is whispered to you):
- **Wardwing:** Flit cancels the first hit each turn; Ward 20 soaks the next 20 that turn.
- **Snapshot:** damage from the character whose turn it is doesn't count.
- **Geode:** the shell soaks up to 20 of each Physical hit and 7 of anything else.
- **Heartstone:** the rune rerolls each turn; the wrong category does a quarter.
- **Splitter:** the first hit splits it into three shards.
- **Mirror Plate:** its ward soaks first and comes back each round.
- **Projectiles are objects** (the system's Object tick): no Pain Threshold, never Unconscious or Prone, not living. The Wardwing is the exception: it's living.

**What's yours:**
- **Festival Lantern:** click **Breaker volley** at the start of each of its 2 rounds and **Shots land** when they hit. Each shot goes through the system's damage, so temp HP (Bloom), Wards, Shields and armor on the lantern count by themselves; only a Block or Parry is yours to rule.
- **Veiled Wisp:** **Reveal** it once someone spots it.
- **Smoke Gourd:** **Clear the smoke** once someone clears or sees through it.
- **Mirror Plate:** **Strip the ward** when someone dispels it.
- **Twin Flight:** both discs must break in the same round.
- Pierce against the Geode's shell, and whether an attack on Snapshot from someone else was a reaction (it counts).

## 4. Scoring and the cut
- **Score:** one point per launch got. The panel tells you after the tenth whether the party advances.
- **The cut:** 7 by default; set it on the panel. One short goes through if the Heartstone broke in 2 rounds or fewer.
- **First place:** a 9 ties the field's best (the Heartstone decides it); a 10 takes it outright.
- **Prize pot:** 1st 2,500 shards; 2nd 1,500; 3rd 800; everyone else 250.
- **The field** (the other 63 teams, at a cut of 7):

  | Score | Teams |
  |---|---|
  | 9 | 1 |
  | 8 | 3, including the favorites |
  | 7 | 6, including the College apprentices |
  | 6 | 14, including the Halflings and the Fire Walkers: both through on the Heartstone |
  | 5 or less | 39 |

- **If the party is cut,** it joins the Commons Cup (*Days 1–4: The Festival*).

## Appendix: the launches
Health is for a party of 5; the panel sets it for yours (most launches scale with the party minus one). A value of 8 or more can't be crit on a d15.

| Slot | Launch | Value | Health (party of 5) | What it tests |
|---|---|---|---|---|
| 1 | @Actor[Ironheart] | 4 | 260 | The opener: slow and tanky. Big damage: Cleave, Rend, Heave, Melt, Corrode. |
| 2 | @Actor[Hailshot pebble] | 5 | 10 pebbles of 16 (2 per party member) | Area attacks, Blast weapons and Force tricks: there are more pebbles than single attacks. |
| 3 | @Actor[Skyglass] | 12 | 52 | No crits: Advantage, rerolls and attack volume. |
| 4 | Combat draw | | | See below. |
| 5 | Support draw | | | See below. |
| 6 | @Actor[Snapshot] | 9 | 50 | Reactions only. |
| 7 | Support draw | | | See below. |
| 8 | Combat draw | | | See below. |
| 9 | @Actor[Geode (core)] | 8 | core 104, shell 128 | The shell blunts Physical hits: Pierce, Bash or other damage types. |
| 10 | @Actor[Heartstone] | 6 | 300, up 3 rounds | Reading the rune and switching damage types. |

**Combat pool** (slots 4 and 8):

| Launch | Value | Health (party of 5) | What it tests |
|---|---|---|---|
| @Actor[Wardwing] | 8 | 28 | Flit and Ward 20 each turn: bait it with cheap or extra attacks; it's living and a Spell. |
| @Actor[Veiled Wisp] | 8 | 80 | Spot (Moderate 10) to find it; unspotted attacks at Disadvantage. |
| @Actor[Splitter] | 6 | 80, then 3 @Actor[Splitter shard] of 28 | Splitting damage across targets. |
| @Actor[Gale Kite] | 10 | 52 | Speed: it crosses in half a round, so Mark, reactions and initiative matter. |

**Support pool** (slots 5 and 7):

| Launch | Value | Health (party of 5) | What it tests |
|---|---|---|---|
| @Actor[Twin Flight disc] | 7 | 2 discs of 80 | Both must break in the same round: Haste, buffs, timing. |
| @Actor[Festival Lantern] | 2 (allies) | 75 | Protecting it from 8 @Actor[Breaker shot] a round (value 12, 7 health, 3d10) for 2 rounds: Wards, Shields, Block, Mend. |
| @Actor[Smoke Gourd] | 8 | 80 | Clearing or seeing through smoke: wind, Light, a Spot (Hard 15), Area attacks. |
| @Actor[Mirror Plate] | 7 | 80, ward 52 a round | Stripping a ward: Dismiss a Wonder, Arcanomancy, Light's Dispersion, Cleave. |

**Catching** a projectile takes Force of about 3× its health. **Summons count as living**, so Death's Wither and Slashing's +4 work on the Wardwing.
