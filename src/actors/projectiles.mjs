// Round 1's projectiles (project doc round1-projectiles, re-tuned 2026-12-07 from the Friday party). Each has the system's fixed dodge
// (flags.flowstate.fixedDodge): an attack hits on a total at or above the value and crits at double. Health scales with the party: the
// Round 1 panel sets it on launch from flags.<module>.r1hp ({ per: × (N−1) shooters } or { member: × N } or { fixed }). The actor's own
// Max HP is built for a party of 8, so the panel only ever trims it (Max HP lost).
import { npc, bio } from "./npc.mjs";
import { F } from "../folders.mjs";
import { MODULE_ID } from "../common.mjs";

const folder = F.actorsRound1._id;
const OBJECT = "An object: no Pain Threshold, never Unconscious or Prone, not a living target. ";
const RULE = "Fixed dodge: an attack hits on a total at or above the value and crits at double (a d15 can't crit a value of 8 or more). Nothing modifies the value. It flies across the field over its turn in the air (one round unless noted).";
const MAX_SHOOTERS = 7;   // built for a party of up to 8

/** How the panel sizes it, in words, for the bio. */
const hpWords = h => h.fixed ? `${h.fixed}` : h.per ? `${h.per} × (party − 1)` : `${h.member} × party size`;
const hpMax = h => h.fixed ?? (h.per ? h.per * MAX_SHOOTERS : h.member * (MAX_SHOOTERS + 1));

function projectile({ key, name, value, hp, size, disposition = -1, token = 0.5, sort, role, notes, linked = false, object = true }) {
  const max = hpMax(hp), mult = size * 3, con = Math.ceil(max / mult);
  const a = npc({ key: `projectile-${key}`, name, img: `projectile_${key}`, folder, sort, size, sp: 0, stats: { con }, sapience: 0,
    disposition, trees: {}, bio: bio(role, { "How it works": `Fixed dodge <strong>${value}</strong>; health <strong>${hpWords(hp)}</strong> (set on launch). ${object ? OBJECT : ""}${RULE}`, ...notes }) });
  a.system.hp = { value: max, lost: con * mult - max };
  a.flags.flowstate.fixedDodge = { on: true, value };
  // A thing, not a creature (system 0.107): no Pain Threshold, never Unconscious or Prone, not a living target. The Wardwing is the exception.
  if (object) a.flags.flowstate.object = true;
  a.flags[MODULE_ID] = { ...a.flags[MODULE_ID], projectile: key, r1hp: hp };
  const sq = Math.max(token, a.prototypeToken.width);
  Object.assign(a.prototypeToken, { width: sq, height: sq, displayBars: 30, displayName: 30, actorLink: linked });
  return a;
}

export const PROJECTILES = [
  // ---- the fixed launches ----
  projectile({ key: "ironheart", name: "Ironheart", value: 4, hp: { per: 65 }, size: 2, sort: 100, role: "Launch 1, the opener: a slow iron ball.",
    notes: { Gimmick: "Tanky and simple: the damage showcase (Cleave, Striker's Rend, Heave, Acid's Melt, Destruction's Corrode)." } }),
  projectile({ key: "hailshot", name: "Hailshot pebble", value: 5, hp: { fixed: 16 }, size: 1, sort: 200, role: "Launch 2: two pebbles per party member, fired together.",
    notes: { Gimmick: "All of them must be destroyed. One hit breaks a pebble, but there are more than single-target attacks can reach in a round: Area attacks, Blast weapons and Force tricks (knocking pebbles into each other) are the answer." } }),
  projectile({ key: "skyglass", name: "Skyglass", value: 12, hp: { per: 13 }, size: 1, sort: 300, role: "Launch 3: a glass bead no bigger than a thumbnail.",
    notes: { Gimmick: "No crits are possible. Rewards Advantage, rerolls, Exact (which damages on a miss) and attack volume." } }),
  projectile({ linked: true, key: "snapshot", name: "Snapshot", value: 9, hp: { member: 10 }, size: 2, sort: 600, role: "Launch 6: launched mid-round.",
    notes: { Gimmick: "Only reactions can hit it (React, Burst, Shield Toss with RP, Lie in Wait, Mark). Launch it mid-turn: it's gone when that turn ends, and damage from the character whose turn it is doesn't count (automatic)." } }),
  projectile({ linked: true, key: "geode", name: "Geode (core)", value: 8, hp: { per: 26 }, size: 2, sort: 900, role: "Launch 9: a stone core inside a steel shell.",
    notes: { Gimmick: "Only the core counts. The <strong>shell</strong> has 32 × (party − 1) health and a Limit of 20 against Physical and 7 against anything else: each hit, it soaks up to its Limit until it breaks, and the rest reaches the core (automatic; Pierce isn't counted, so adjust by hand). Non-Physical damage, Pierce or Bash beats breaking the shell first." } }),
  projectile({ linked: true, key: "heartstone", name: "Heartstone", value: 6, hp: { per: 75 }, size: 3, token: 1, sort: 1000, role: "Launch 10: stays up 3 rounds.",
    notes: { Gimmick: "Each turn a rune shows which damage category works (Physical, Elemental or Magical); a Spot (DC 10) reads it. Matching hits deal full damage; others are doubly Weakened (×0.25). Both are automatic: the rune rerolls each turn and is whispered to you. Physical is Physical; heat, cold, acid and radiation are Elemental; arcane, supernatural and any spell are Magical. How many rounds it took breaks a tie at the cut." } }),
  // ---- the combat pool (two are drawn each run: slots 4 and 8) ----
  projectile({ linked: true, object: false, key: "wardwing", name: "Wardwing", value: 8, hp: { per: 7 }, size: 1, sort: 400, role: "Combat pool: a small summoned flier (living, and a Spell).",
    notes: { Gimmick: ["<strong>Flit</strong> (reaction): cancels the first hit each turn. <strong>Ward 20</strong>: soaks the next 20 damage that turn. Both reset each turn and are automatic. Bait it with cheap or extra attacks (Fast, Solitary), stack reactions into one turn, Pierce.",
      "It counts as <strong>living</strong> for this round (Death's Wither, Slashing's +4), and as a <strong>Spell</strong>: dispelling it works (Arcanomancy, Light's Dispersion)."] } }),
  projectile({ key: "veiledwisp", name: "Veiled Wisp", value: 8, hp: { per: 20 }, size: 1, sort: 450, role: "Combat pool: hidden by an illusion, humming.",
    notes: { Gimmick: "Placed hidden. A Spot (Moderate 10) finds it; once spotted, Hearing gives its location (Reveal it). Unspotted attackers have Disadvantage, or Area-attack a guessed point. The veil is a Spell (Arcanomancy, Light's Dispersion)." } }),
  projectile({ linked: true, key: "splitter", name: "Splitter", value: 6, hp: { per: 20 }, size: 2, sort: 470, role: "Combat pool: a scored clay disc built to shatter.",
    notes: { Gimmick: "The first hit doesn't hurt it: it splits into three shards (7 × (party − 1) health each), and all three must break. Automatic: the panel swaps the disc for its shards." } }),
  projectile({ key: "splittershard", name: "Splitter shard", value: 6, hp: { per: 7 }, size: 1, sort: 480, role: "One of the Splitter's three shards." , notes: { Gimmick: "All three must break." } }),
  projectile({ key: "galekite", name: "Gale Kite", value: 10, hp: { per: 13 }, size: 1, sort: 490, role: "Combat pool: a wind-driven kite that darts across the field.",
    notes: { Gimmick: "It flies twice as fast as anything else and weaves as it goes, so it's across the field in half a round: Mark, reactions and whoever acts first matter. No crits on a d15 below 20." } }),
  // ---- the support pool (two are drawn each run: slots 5 and 7) ----
  projectile({ key: "twinflight", name: "Twin Flight disc", value: 7, hp: { per: 20 }, size: 1, sort: 500, role: "Support pool: one of two discs fired together.",
    notes: { Gimmick: "Both discs must break in the <strong>same round</strong>. If one breaks and the other is still up when the round ends, the launch is missed. Haste, buffs and Advantage pay off; so does holding damage until both can be finished." } }),
  projectile({ key: "lantern", name: "Festival Lantern", value: 2, hp: { member: 15 }, size: 2, disposition: 1, sort: 800, role: "Support pool: protect it.",
    notes: { Gimmick: "It drifts for 2 rounds while the breakers fire a volley at it each round (party size + 3 shots; the panel places them). Each shot that isn't stopped deals 3d10 to the lantern. Shooting shots down works (value 12, 7 health) but can't stop them all: Wards, Shields, Block, Redirect, Dampen, Mend or catching it (~135 Force) are the reliable answer. Its fixed dodge of 2 is for allies targeting it. Success is the lantern surviving." } }),
  projectile({ key: "breakershot", name: "Breaker shot", value: 12, hp: { fixed: 7 }, size: 1, sort: 850, role: "A breaker's shot at the Festival Lantern.",
    notes: { Gimmick: "Shoot it down before it lands (no crits possible). If it isn't stopped, it deals 3d10 to the lantern." } }),
  projectile({ key: "smokegourd", name: "Smoke Gourd", value: 8, hp: { per: 20 }, size: 1, sort: 520, role: "Support pool: a gourd trailing thick smoke.",
    notes: { Gimmick: "It flies hidden in its own smoke: attacks on it are at Disadvantage until someone clears or sees through the smoke (wind or Force, a Light Wonder, a Spot (Hard 15) to pick it out, any Area attack through the cloud). Clear the smoke on the panel and the gourd is revealed." } }),
  projectile({ linked: true, key: "mirrorplate", name: "Mirror Plate", value: 7, hp: { per: 20 }, size: 2, sort: 540, role: "Support pool: a silvered plate wrapped in a ward.",
    notes: { Gimmick: "Its ward soaks the first 13 × (party − 1) damage each round and comes back at the start of the next. Strip it (Dismiss a Wonder, Arcanomancy, Light's Dispersion, a hit with Cleave of at least its strength) and the plate is bare until then: Strip the ward on the panel. Automatic soak." } })
];
