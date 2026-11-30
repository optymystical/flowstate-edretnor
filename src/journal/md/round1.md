## How it runs
Day 1, sixty-four teams shooting in heats; the top 16 advance. Ten launches, one at a time; the party as a whole must destroy each one. On one launch, the Festival Lantern, they must protect it instead. **7 or more advances.** On a 6, the Heartstone breaks the tie: a team that broke it within 2 rounds advances. Top contestants score 8–9; a 9 ties the best of the field for first (the Heartstone decides it), and a 10 takes it outright.

- **Static dodge value:** each projectile has a fixed value instead of a die. An attack hits on a roll ≥ that value and crits on a roll ≥ 2× the value. A d15 can't crit a value of 8 or more.
- **No modifiers:** nothing can modify the value, and the projectile makes no defense roll.
- **Flight time:** one turn in the air. Two exceptions: the Heartstone stays up 3 turns, and Snapshot can only be hit with reactions.
- **Pacing:** the round runs as active combat. A projectile launches at the top of a round, the following round is an off-turn, and the cycle repeats. Energy follows combat rules and doesn't fully refill, so it becomes the budget. The off-turn is for recovering energy, retrieving thrown weapons and repositioning. **Run the off-turn as one beat:** everyone says what they do at once, then step the combat tracker straight through it. Nothing is in the air, so there's nothing to resolve, and the round takes about half as long.
- **Catching** a projectile mid-flight takes Force of about 3× its health.
- **Summons count as living,** so Death's Wither and Slashing's +4 work on Wardwing.
- **The field:** projectiles fly through the lane 20–30 ft out from the contestant line (marked on the scene), so Area attacks and Blast weapons can reach them.

## Running it in Foundry
Open the **Round 1: Launch Panel** macro (GM) with the *Round 1: The Projectile Shoot* scene in view, and start combat with the party.

1. **Top of a round: launch.** Click **Launch** on the next projectile. It appears in the flight lane (Hailshot places all 10 pebbles; the Veiled Wisp goes in hidden; for the Festival Lantern, add the 6 breaker shots with **+ Breaker shot** as they fire).
2. **The party attacks it** the normal way: target the token and attack. Every projectile has a **fixed dodge**, so the system answers at once: a hit on a total at or above the value, a crit at double, damage applied to its health.
3. **Record it.** Click **Got it** or **Missed**. That clears the lane and updates the score (whispered to you). For the Lantern, "got it" means it survived.
4. **The next round is the off-turn,** run as one beat: everyone declares at once (recover energy, fetch thrown weapons, reposition), then click through the tracker. Then launch the next one.

When the Heartstone is recorded as got, the panel notes how many rounds it took (the tiebreak on a 6), and once all ten are in it tells you whether the party advances.

**The gimmicks run themselves** (each adjustment is whispered to you):
- **Wardwing:** Flit cancels the first hit each turn, then Ward 15 soaks the next 15 damage that turn.
- **Snapshot:** launch it mid-turn. Damage from the character whose turn it is doesn't count, and it falls when that turn ends.
- **Geode:** the shell (100) soaks up to 20 of each Physical hit and 7 of anything else; the rest reaches the core.
- **Heartstone:** its rune is rolled at launch and rerolled every turn (players read it with a Spot, DC 10); damage of the wrong category is cut to a quarter. You're told when it has been up 3 rounds.
- **Festival Lantern:** **Shots land** rolls 3d10 for each breaker shot still in the air and takes it off the lantern.
- **Veiled Wisp:** **Reveal** shows it once someone spots it.

Still yours: Pierce against the Geode's shell, and whether a given attack on Snapshot was a reaction when it comes from someone other than the active character (it counts).

## The ten launches
| # | Projectile | Value | Health | Gimmick |
|---|---|---|---|---|
| 1 | **Fieldstone** (clay/stone disc) | 4 | 80 | Teaches the baseline. |
| 2 | **Hailshot** (10 pebbles, fired together) | 4 | 12 each | **All 10** must be destroyed. Mental Area attacks (radius, cone, line), Magic Area spells and Blast weapons can reach the lane. |
| 3 | **Ironheart** (iron ball, slow) | 2 | 200 | The damage showcase: Cleave, Striker's Rend, Heave, Acid's Melt, Destruction's Corrode. |
| 4 | **Skyglass** (tiny glass sphere) | 12 | 25 | About two hits, and no crits are possible. Rewards Advantage, Chant rerolls, Exact (which damages on a miss) and attack volume. |
| 5 | **Wardwing** (a small summoned creature; living) | 5 | 25 | **Ward 15**, which resets at the start of each party member's turn. **Flit** reaction cancels the first hit each party member's turn. Bait it with cheap or extra attacks (Fast, Solitary), stack reactions into one member's turn, Pierce, dispel it (it's a Spell), Wither or Slashing. |
| 6 | **Snapshot** | 6 | 35 | Launched mid-round, so it can only be hit with reactions (React, Burst, Shield Toss with RP, Lie in Wait). |
| 7 | **Veiled Wisp** (veiled by Illusion, humming) | 6 | 60 | Needs a Spot check (Moderate 10) to find; once spotted, Hearing gives its location. Unspotted attackers have Disadvantage, or Area-attack a guessed point. The veil is a Spell (Arcanomancy, Light's Dispersion). |
| 8 | **Festival Lantern** (protect) | 2 (for allies targeting it) | 45 | Drifts for 2 rounds while breakers fire **6 shots**. Each shot has value 6, health 5, and deals 3d10 (~16), so the lantern survives two hits. Stop shots by shooting them down with reactions, or protect the lantern: Shield, Accretion, Block, Redirect, Dampen, Mend, or catch it with ~135 Force. |
| 9 | **Geode** (stone core in a steel shell) | 6 | Core 40; shell 100 | The shell's Limit is 20 vs Physical and ~7 vs anything else, and only the core counts. Punching through with non-Physical damage, Pierce or Bash beats breaking the shell first. |
| 10 | **Heartstone** (3 turns) | 3 | 350–375 | Each turn a rune shows which damage category works (Physical, Elemental or Magical); a Spot check at DC 10 reads it. Matching hits deal full damage; others are doubly Weakened (×0.25). All Magic damage counts as Magical. |

The order is yours; the Lantern is public, and the Scout results reveal the twists (roll them on **Round 1: projectile twists**). The projectiles are actors in *Round 1: Projectiles*.

## Expected results
Tuned for a party of four starting characters (45/15, d15 attacks, Power 3, about 8 attacks a turn).

| # | Projectile | A baseline party succeeds |
|---|---|---|
| 1 | Fieldstone | 99% |
| 2 | Hailshot | 95% with one Area user making 2 Area attacks |
| 3 | Ironheart | 85%; about 93% with one object-damage booster |
| 4 | Skyglass | 68%; about 83% with one Advantage user |
| 5 | Wardwing | 75%; about 95% with extra-attack builds |
| 6 | Snapshot | 83% with 3–5 reactions |
| 7 | Veiled Wisp | 82% |
| 8 | Festival Lantern | 74% |
| 9 | Geode | 82% |
| 10 | Heartstone | 85% at 350 health; about 77% at 375 |

A baseline party lands around 8.2 of 10, and a party that uses its kit well lands 9–10. Under combat pacing, energy-hungry boosters show up less often, so real results run slightly lower.

**The field and the cut:** the other 63 teams, so the cut lands as described.

| Score | Teams |
|---|---|
| 9 | 1 |
| 8 | 3, including the favorites |
| 7 | 6, including the College apprentices |
| 6 | 14, including the Halflings and the Fire Walkers. Six of them advance on the Heartstone, the Halflings and the Fire Walkers among them (both broke it in 2 rounds) |
| 5 or less | 39 |

**Prize pot:** 1st 2,500 shards; 2nd 1,500; 3rd 800; anyone else a 250 appearance fee. A 9 ties for first (the Heartstone decides it); a 10 takes it outright.
