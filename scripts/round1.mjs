import { onLevel } from "./levels.mjs";
// The Round 1 panel (GM): draw the run's line-up, launch each projectile into the flight lane at the top of a round, fly it across the
// field one step per turn (so Mark and the like trigger), record whether the party got it, and keep the score.
const MODULE_ID = "flowstate-edretnor";
const G = 100;                                   // px per square on the Round 1 scene (dev/maps/round1.py)
const LANE_Y = 14, LANE_X0 = 2, LANE_X1 = 34;    // the flight lane: 20-30 ft out from the contestant line, across the field
const ELEVATION = 10;                            // projectiles fly 10 ft up

/** The line-up: fixed slots, and four drawn slots (two from each pool). */
export const COMBAT_POOL = ["wardwing", "veiledwisp", "splitter", "galekite"];
export const SUPPORT_POOL = ["twinflight", "lantern", "smokegourd", "mirrorplate"];
const SLOTS = ["ironheart", "hailshot", "skyglass", { pool: "combat", i: 0 }, { pool: "support", i: 0 }, "snapshot", { pool: "support", i: 1 }, { pool: "combat", i: 1 }, "geode", "heartstone"];
const INFO = {
  ironheart: { label: "Ironheart", note: "the opener: slow and tanky" },
  hailshot: { label: "Hailshot", note: "2 pebbles per party member; all must break" },
  skyglass: { label: "Skyglass", note: "value 12: no crits" },
  snapshot: { label: "Snapshot", note: "launch it mid-turn; reactions only; gone when the turn ends" },
  geode: { label: "Geode", note: "the shell soaks automatically" },
  heartstone: { label: "Heartstone", note: "3 rounds; rune rerolls each turn; wrong category ×0.25", rounds: 3 },
  wardwing: { label: "Wardwing", note: "Flit and Ward 20 automatic, per turn" },
  veiledwisp: { label: "Veiled Wisp", note: "placed hidden; Reveal once spotted", hidden: true },
  splitter: { label: "Splitter", note: "the first hit splits it into 3 shards (automatic)" },
  galekite: { label: "Gale Kite", note: "flies twice as fast and weaves", speed: 2 },
  twinflight: { label: "Twin Flight", note: "2 discs; both must break in the same round", count: 2 },
  lantern: { label: "Festival Lantern", note: "protect it for 2 rounds; a breaker volley each round", rounds: 2 },
  smokegourd: { label: "Smoke Gourd", note: "hidden in smoke (attacks at Disadvantage) until cleared", hidden: true, smoke: true },
  mirrorplate: { label: "Mirror Plate", note: "its ward soaks 10 × (party − 1) each round until stripped" }
};

export const registerRound1Settings = () =>
  game.settings.register(MODULE_ID, "round1", { scope: "world", config: false, type: Object, default: {} });
const state = () => foundry.utils.deepClone(game.settings.get(MODULE_ID, "round1") ?? {});
const save = s => game.settings.set(MODULE_ID, "round1", s);
const actorFor = key => game.actors.find(a => a.flags?.[MODULE_ID]?.projectile === key);
const sceneR1 = () => game.scenes.find(s => s.flags?.[MODULE_ID]?.round1);
const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);
const gmNote = content => ChatMessage.create({ content: `<p>${content}</p>`, whisper: gmIds(), speaker: { alias: "Round 1" } });
const turnKey = () => game.combat?.started ? `${game.combat.id}:${game.combat.round}:${game.combat.turn}` : "none";
const launched = (scene, key) => scene.tokens.filter(t => t.flags?.[MODULE_ID]?.round1Launch === key);
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Roll this run's four drawn launches (two combat, two support). The Setup macro calls it too. */
export async function drawRun() {
  const s = state();
  s.draws = { combat: shuffle(COMBAT_POOL).slice(0, 2), support: shuffle(SUPPORT_POOL).slice(0, 2) };
  s.results = {}; delete s.heartstoneRounds;
  await save(s);
  Round1Panel.instance?.render();
  return s.draws;
}
/** The ten launches of this run, in order. */
export function lineup(s = state()) {
  const draws = s.draws ?? { combat: COMBAT_POOL.slice(0, 2), support: SUPPORT_POOL.slice(0, 2) };
  return SLOTS.map((slot, i) => {
    const key = typeof slot === "string" ? slot : draws[slot.pool][slot.i];
    return { slot: i + 1, key, ...INFO[key], drawn: typeof slot !== "string" ? slot.pool : null };
  });
}
/** The party size: the panel's override, else the player characters in the combat, else the characters with a player owner. */
export function partySize(s = state()) {
  if (s.party > 0) return s.party;
  const inCombat = game.combat?.combatants.filter(c => c.actor?.type === "character").length ?? 0;
  if (inCombat) return inCombat;
  return Math.max(1, game.actors.filter(a => a.type === "character" && a.hasPlayerOwner).length);
}
/** A projectile's launch health for a party of n. */
export function launchHP(actor, n) {
  const h = actor.flags?.[MODULE_ID]?.r1hp ?? {};
  if (h.fixed) return h.fixed;
  if (h.member) return h.member * n;
  return (h.per ?? 10) * Math.max(1, n - 1);
}

/** Put a projectile (or a cluster of them) into the flight lane on the Round 1 scene. */
export async function launch(key, { count = 1, hidden = false, at = null, flight = true } = {}) {
  const scene = sceneR1(), actor = actorFor(key);
  if (!scene || !actor) return ui.notifications.warn("Edretnor: import the Round 1 scene and projectiles first.");
  const n = partySize(), hp = launchHP(actor, n);
  const fullMax = (actor.system.hp?.max ?? 0) + (actor.system.hp?.lost ?? 0);   // the actor's untrimmed Max HP
  const hpUpd = { value: hp, lost: Math.max(0, fullMax - hp) };
  if (actor.prototypeToken.actorLink) await actor.update({ "system.hp": hpUpd, [`flags.${MODULE_ID}.r1`]: SPECIAL[key]?.start(n) ?? {} });
  if (canvas.scene?.id !== scene.id) ui.notifications.info("The projectile is on the Round 1 scene; view it to see it.");
  const w = actor.prototypeToken.width * G;
  const spots = at ? [at] : count > 1
    ? Array.from({ length: count }, (_, i) => [LANE_X0 + (i % 6) * 0.9, LANE_Y + (Math.floor(i / 6) - 0.5) * 1.1 + (i % 2 ? 0.3 : -0.3)])
    : [[LANE_X0, LANE_Y]];
  const data = [];
  for (const [x, y] of spots) {
    const t = await actor.getTokenDocument({ x: Math.round(x * G - w / 2), y: Math.round(y * G - w / 2), hidden, elevation: ELEVATION });
    const obj = onLevel(foundry.utils.mergeObject(t.toObject(), { flags: { [MODULE_ID]: { round1Launch: key, turn: turnKey(), flight } } }), scene);
    if (!actor.prototypeToken.actorLink) obj.delta = foundry.utils.mergeObject(obj.delta ?? {}, { system: { hp: hpUpd } });
    data.push(obj);
  }
  const made = await scene.createEmbeddedDocuments("Token", data);
  if (INFO[key]?.smoke) for (const t of made) await addSmoke(scene, t);
  if (key === "heartstone") await gmNote(`The Heartstone is up for 3 rounds (${hp} health). Its rune shows <strong>${actor.getFlag(MODULE_ID, "r1")?.rune}</strong> (a Spot, DC 10, reads it). Each new turn rerolls the rune.`);
  else await gmNote(`${INFO[key]?.label ?? actor.name} launched for a party of ${n}: ${count > 1 ? `${count} × ` : ""}${hp} health.`);
  return made;
}
/** Remove every launched projectile (and its smoke) from the Round 1 scene. */
export async function clearLaunch() {
  const scene = sceneR1(); if (!scene) return;
  const ids = scene.tokens.filter(t => t.flags?.[MODULE_ID]?.round1Launch).map(t => t.id);
  if (ids.length) await scene.deleteEmbeddedDocuments("Token", ids);
  const smoke = scene.drawings.filter(d => d.flags?.[MODULE_ID]?.round1Smoke).map(d => d.id);
  if (smoke.length) await scene.deleteEmbeddedDocuments("Drawing", smoke);
}

// ---- smoke (the Smoke Gourd) ----
const SMOKE_R = 1.5;   // squares
async function addSmoke(scene, token) {
  const c = tokenCenter(token), r = SMOKE_R * G;
  const [d] = await scene.createEmbeddedDocuments("Drawing", [{ x: c.x - r, y: c.y - r, shape: { type: "e", width: 2 * r, height: 2 * r },
    fillType: 1, fillColor: "#8a8a8a", fillAlpha: 0.7, strokeWidth: 0, elevation: ELEVATION + 1, flags: { [MODULE_ID]: { round1Smoke: token.id } } }]);
  return d;
}
export async function clearSmoke() {
  const scene = sceneR1(); if (!scene) return;
  const smoke = scene.drawings.filter(d => d.flags?.[MODULE_ID]?.round1Smoke).map(d => d.id);
  if (smoke.length) await scene.deleteEmbeddedDocuments("Drawing", smoke);
  for (const t of launched(scene, "smokegourd")) await t.update({ hidden: false });
  await gmNote("The smoke clears: the Smoke Gourd is in plain sight.");
}

// ---- flight: one step per turn ----
const tokenCenter = t => ({ x: t.x + (t.width * G) / 2, y: t.y + (t.height * G) / 2 });
/** How far a projectile moves each turn: across the lane over its rounds in the air, one step per combatant turn. */
function stepSize(key, combat) {
  const turns = Math.max(1, combat?.turns?.length ?? 4), rounds = INFO[key]?.rounds ?? 1;
  return ((LANE_X1 - LANE_X0) * G) / (turns * rounds) * (INFO[key]?.speed ?? 1);
}
async function fly(combat) {
  const scene = sceneR1(); if (!scene) return;
  const moving = scene.tokens.filter(t => t.flags?.[MODULE_ID]?.round1Launch && t.flags[MODULE_ID].flight && (t.actor?.system.hp.value ?? 1) > 0);
  const crossed = [];
  for (const t of moving) {
    const key = t.flags[MODULE_ID].round1Launch, endX = LANE_X1 * G - (t.width * G) / 2;
    if (t.x >= endX) continue;
    const x = Math.min(endX, Math.round(t.x + stepSize(key, combat)));
    const weave = key === "galekite" ? Math.round((Math.random() < 0.5 ? -1 : 1) * G) : 0;
    const y = Math.max((LANE_Y - 2) * G, Math.min((LANE_Y + 1) * G, t.y + weave));
    const dx = x - t.x, dy = y - t.y;
    await t.update({ x, y }, { animate: true });            // a plain move: Mark, Palisade and the like see the projectile moving
    const smoke = scene.drawings.find(d => d.flags?.[MODULE_ID]?.round1Smoke === t.id);
    if (smoke) await smoke.update({ x: smoke.x + dx, y: smoke.y + dy });
    if (x >= endX) crossed.push(t.name);
  }
  if (crossed.length) await gmNote(`${[...new Set(crossed)].join(", ")} ${crossed.length === 1 ? "has" : "have"} crossed the field: anything still up is a miss.`);
}

// ---- the gimmicks, automated ----
// The system posts a hit's damage card (flags.flowstate.damage: target, type, attacker) and then lowers the target's HP. preUpdateActor
// catches that HP change on the client making it and adjusts it. Projectiles with state (Wardwing, Snapshot, the Geode, the Heartstone,
// the Splitter, the Mirror Plate) have linked tokens so the state lives on the actor.
const RUNES = ["Physical", "Elemental", "Magical"];
const rollRune = () => RUNES[Math.floor(Math.random() * 3)];
const SPECIAL = {
  wardwing: { start: () => ({ key: null, flit: null, ward: 20 }) },
  geode: { start: n => ({ shell: 32 * Math.max(1, n - 1) }) },
  heartstone: { start: () => ({ rune: rollRune(), round: game.combat?.round ?? 0 }) },
  snapshot: { start: () => ({}) },
  splitter: { start: () => ({ split: false }) },
  mirrorplate: { start: n => ({ ward: 13 * Math.max(1, n - 1), full: 13 * Math.max(1, n - 1), round: game.combat?.round ?? 0 }) }
};
function lastDamage(actor) {
  const msgs = game.messages.contents;
  for (let i = msgs.length - 1, n = 0; i >= 0 && n < 25; i--, n++) {
    const d = msgs[i].flags?.flowstate?.damage;
    if (d && (d.target === actor.uuid || d.target?.endsWith?.(`Actor.${actor.id}`))) return { id: msgs[i].id, ...d };
  }
  return null;
}
function category(dmg) {
  const def = game.messages.get(dmg.defenseMessage)?.flags?.flowstate?.defense;
  const atk = def ? game.messages.get(def.attackMessage)?.flags?.flowstate?.attack : null;
  if (atk?.opts?.spell) return "Magical";
  if (dmg.type === "physical") return "Physical";
  if (["arcane", "supernatural"].includes(dmg.type)) return "Magical";
  return "Elemental";
}
function adjustHit(actor, changes, options = {}) {
  const key = actor.flags?.[MODULE_ID]?.projectile;
  if (!SPECIAL[key] || options.edretnorR1Fix) return;
  const flat = "system.hp.value" in changes;
  const next = flat ? changes["system.hp.value"] : foundry.utils.getProperty(changes, "system.hp.value");
  if (next === undefined) return;
  const old = actor.system.hp.value, dmg = old - next;
  if (!(dmg > 0)) return;
  if (foundry.utils.getProperty(changes, "system.hp.lost") !== undefined || changes["system.hp.lost"] !== undefined) return;   // the panel sizing it
  const hit = lastDamage(actor);
  const st = foundry.utils.deepClone(actor.flags[MODULE_ID].r1 ?? SPECIAL[key].start(partySize()));
  let take = dmg, note = null;
  if (key === "wardwing") {
    const k = turnKey();
    if (st.key !== k) Object.assign(st, { key: k, flit: null, ward: 20 });
    if (!st.flit || (hit && st.flit === hit.id)) { st.flit = hit?.id ?? "?"; take = 0; note = `Wardwing <strong>Flits</strong>: the first hit this turn misses it (${dmg} cancelled).`; }
    else { const soak = Math.min(st.ward, dmg); st.ward -= soak; take = dmg - soak; if (soak) note = `Wardwing's Ward soaks ${soak} (${st.ward} left this turn); it takes ${take}.`; }
  } else if (key === "geode") {
    const limit = hit?.type === "physical" ? 20 : 7, soak = Math.min(dmg, limit, st.shell);
    st.shell -= soak; take = dmg - soak;
    if (soak) note = `The Geode's shell takes ${soak} (Limit ${limit} vs ${hit?.type ?? "this damage"}; ${st.shell} shell left); ${take} reaches the core.`;
  } else if (key === "heartstone") {
    const cat = hit ? category(hit) : null;
    if (cat && cat !== st.rune) { take = Math.floor(dmg * 0.25); note = `The Heartstone's rune shows ${st.rune}: ${cat} damage is doubly Weakened, ${dmg} → ${take}.`; }
  } else if (key === "snapshot") {
    const current = game.combat?.combatant?.actor?.uuid;
    if (hit && current && hit.attacker === current) { take = 0; note = "Only reactions can hit Snapshot: an attack on your own turn doesn't count."; }
  } else if (key === "splitter") {
    if (!st.split) { st.split = true; take = 0; note = "The Splitter shatters into three shards (all three must break)."; }
  } else if (key === "mirrorplate") {
    const soak = Math.min(st.ward, dmg); st.ward -= soak; take = dmg - soak;
    if (soak) note = `The Mirror Plate's ward soaks ${soak} (${st.ward} left this round); it takes ${take}.`;
  }
  if (flat) changes["system.hp.value"] = old - take; else foundry.utils.setProperty(changes, "system.hp.value", old - take);
  foundry.utils.setProperty(changes, `flags.${MODULE_ID}.r1`, st);
  // What the projectile should be left with, for the check after the update (verifyHit): if the system's damage writes HP in a way this
  // change doesn't survive, the GM's client puts the difference back.
  options.edretnorR1 = { hp: old - take, st };
  if (note) gmNote(note);
}
/** After a projectile's HP changed (active GM): if it ended lower than the gimmick allowed, give the difference back. */
async function verifyHit(actor, changes, options) {
  const want = options?.edretnorR1;
  if (!want || options.edretnorR1Fix || game.user !== game.users.activeGM) return;
  const now = actor.system.hp?.value;
  if (typeof now !== "number" || now >= want.hp) return;
  await actor.update({ "system.hp.value": want.hp, [`flags.${MODULE_ID}.r1`]: want.st }, { edretnorR1Fix: true });
  console.warn(`${MODULE_ID} | Round 1: ${actor.name} took more than its gimmick allows (${now} → ${want.hp}); corrected.`);
}
/** Swap the Splitter for its three shards where it is. */
let splitting = false;
async function splitNow() {
  const scene = sceneR1(); if (!scene || !game.user.isActiveGM || splitting) return;
  const [disc] = launched(scene, "splitter"); if (!disc) return;
  splitting = true;
  try {
  const c = tokenCenter(disc);
  await disc.delete();
  for (const [dx, dy] of [[-0.8, -0.6], [0.8, -0.6], [0, 0.8]]) await launch("splittershard", { at: [c.x / G + dx, c.y / G + dy] });
  } finally { splitting = false; }
}
/** Strip the Mirror Plate's ward until the next round. */
export async function stripWard() {
  const a = actorFor("mirrorplate"); if (!a) return;
  await a.setFlag(MODULE_ID, "r1", { ...(a.getFlag(MODULE_ID, "r1") ?? {}), ward: 0 });
  await gmNote("The Mirror Plate's ward is stripped: it's bare until the next round.");
}
/** Each new turn: projectiles fly a step; the Heartstone's rune changes; Snapshot is gone once its turn ends; the Mirror Plate's ward returns each round. */
async function onTurn(combat, changed) {
  if (!game.user.isActiveGM || !("turn" in changed || "round" in changed)) return;
  const scene = sceneR1(); if (!scene) return;
  await fly(combat);
  for (const t of scene.tokens.filter(t => t.flags?.[MODULE_ID]?.round1Launch === "snapshot" && t.flags[MODULE_ID].turn !== turnKey())) {
    await t.delete(); await gmNote("Snapshot's turn is over: it falls.");
  }
  const hs = actorFor("heartstone");
  if (hs && launched(scene, "heartstone").length) {
    const st = { ...(hs.getFlag(MODULE_ID, "r1") ?? {}), rune: rollRune() };
    await hs.setFlag(MODULE_ID, "r1", st);
    const up = combat.round - (st.round ?? combat.round);
    await gmNote(up >= 3 ? `The Heartstone has been up 3 rounds: it lands (${hs.system.hp.value} health left).` : `The Heartstone's rune now shows <strong>${st.rune}</strong> (Spot DC 10 to read).`);
  }
  const mp = actorFor("mirrorplate");
  if ("round" in changed && mp && launched(scene, "mirrorplate").length) {
    const st = mp.getFlag(MODULE_ID, "r1") ?? {};
    if (st.ward !== st.full) { await mp.setFlag(MODULE_ID, "r1", { ...st, ward: st.full }); await gmNote(`The Mirror Plate's ward is back (${st.full}).`); }
  }
}
export function registerRound1Hooks() {
  Hooks.on("preUpdateActor", (actor, changes, options) => { try { adjustHit(actor, changes, options); } catch (err) { console.error(`${MODULE_ID} | Round 1`, err); } });
  Hooks.on("updateActor", (actor, changes, options) => { verifyHit(actor, changes, options).catch(err => console.error(`${MODULE_ID} | Round 1`, err)); });
  Hooks.on("updateCombat", (combat, changed) => onTurn(combat, changed).catch(err => console.error(`${MODULE_ID} | Round 1`, err)));
  // The Splitter's shards are placed by the GM's client once its first hit is recorded (the hit may come from a player's client).
  Hooks.on("updateActor", actor => {
    if (game.user.isActiveGM && actor.flags?.[MODULE_ID]?.projectile === "splitter" && actor.flags[MODULE_ID].r1?.split && sceneR1() && launched(sceneR1(), "splitter").length)
      splitNow().catch(err => console.error(`${MODULE_ID} | Round 1`, err));
  });
  // Projectiles are objects: they never fall Unconscious or Prone (the Pain Threshold doesn't apply to them).
  // The system's Object tick (0.107) keeps every projectile out of Unconscious and Prone. Two gaps are left: no projectile sleeps (Dormant), and
  // the Wardwing, which stays living for Wither and Slashing, isn't an object, so it is kept up here.
  Hooks.on("preCreateActiveEffect", effect => {
    const actor = effect.parent, key = actor?.flags?.[MODULE_ID]?.projectile;
    if (!key) return;
    const blocked = key === "wardwing" ? ["unconscious", "prone", "dormant"] : ["dormant"];
    if ([...(effect.statuses ?? [])].some(s => blocked.includes(s))) return false;
  });
}

// ---- the Lantern's breakers ----
/** A volley at the Festival Lantern: party size + 3 shots around it. */
export async function breakerVolley() {
  const scene = sceneR1(); const [lantern] = scene ? launched(scene, "lantern") : [];
  if (!lantern) return ui.notifications.warn("Launch the Festival Lantern first.");
  const n = partySize() + 3, c = tokenCenter(lantern);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    await launch("breakershot", { at: [c.x / G + Math.cos(a) * 2.2, c.y / G + Math.sin(a) * 1.6], flight: false });
  }
}
/**
 * The breaker shots still in the air hit the Festival Lantern: 3d10 physical each, one at a time through the system's own damage
 * (game.flowstate.actions.applyDamage), so whatever protects the Lantern counts: temp HP (Bloom and the like), Wards, Shields, armor,
 * a Festival Token (Protection). Blocking and Parrying are reactions to an attack, so those stay the GM's to rule.
 */
export async function landShots() {
  const scene = sceneR1(); if (!scene) return;
  const shots = launched(scene, "breakershot");
  const [lantern] = launched(scene, "lantern");
  const live = shots.filter(t => (t.actor?.system.hp.value ?? 0) > 0);
  const rolls = [];
  for (let i = 0; i < live.length; i++) rolls.push(await new Roll("3d10").evaluate());
  const total = rolls.reduce((n, r) => n + r.total, 0);
  const actor = lantern?.actor, before = actor?.system.hp.value ?? 0;
  const apply = game.flowstate?.actions?.applyDamage;
  if (actor && total) {
    for (const r of rolls) {
      if (apply) await apply(actor, r.total, "physical", { archetype: "martial" });
      else await actor.update({ "system.hp.value": actor.system.hp.value - r.total });
    }
  }
  if (shots.length) await scene.deleteEmbeddedDocuments("Token", shots.map(t => t.id));
  const after = actor?.system.hp.value ?? 0, lost = Math.max(0, before - after);
  await ChatMessage.create({ rolls, whisper: gmIds(), speaker: { alias: "Round 1" },
    content: `<p><strong>Breaker shots:</strong> ${shots.length - live.length} shot down, ${live.length} land${live.length === 1 ? "s" : ""} on the Festival Lantern${live.length ? ` for ${rolls.map(r => r.total).join(" + ")} = <strong>${total}</strong>` : ""}.${live.length && actor ? ` After its protection (temp HP, Wards, Shields, armor), it loses <strong>${lost}</strong> health.` : ""} It has ${actor ? after : "?"} health left.${live.length ? " A Block or Parry on a shot is yours to rule: give that health back by hand." : ""}</p>` });
}
/** Reveal the Veiled Wisp (to everyone; it's been spotted). */
export async function revealWisp() {
  for (const t of sceneR1()?.tokens.filter(t => t.flags?.[MODULE_ID]?.round1Launch === "veiledwisp") ?? []) await t.update({ hidden: false });
}

export class Round1Panel extends foundry.applications.api.ApplicationV2 {
  static instance = null;
  static DEFAULT_OPTIONS = {
    id: "edretnor-round1-panel", tag: "section", classes: ["edretnor-round1"],
    window: { title: "Round 1: The Projectile Shoot", icon: "fa-solid fa-bullseye", resizable: true },
    position: { width: 600, height: "auto" },
    actions: { launch: Round1Panel.#launch, volley: () => breakerVolley(), land: () => landShots(), reveal: () => revealWisp(), smoke: () => clearSmoke(),
      strip: () => stripWard(), score: Round1Panel.#score, clear: Round1Panel.#clear, reset: Round1Panel.#reset, draw: Round1Panel.#draw, party: Round1Panel.#party, cut: Round1Panel.#cut }
  };
  static open() { if (!game.user.isGM) return ui.notifications.warn("The Round 1 panel is for the GM."); (Round1Panel.instance ??= new Round1Panel()).render({ force: true }); return Round1Panel.instance; }

  async _renderHTML() {
    const s = state(), results = s.results ?? {}, cut = s.cut ?? 7, n = partySize(s);
    const score = Object.values(results).filter(Boolean).length, done = Object.keys(results).length;
    const extra = { lantern: `<button data-action="volley">Breaker volley</button> <button data-action="land">Shots land</button>`,
      veiledwisp: `<button data-action="reveal">Reveal</button>`, smokegourd: `<button data-action="smoke">Clear the smoke</button>`, mirrorplate: `<button data-action="strip">Strip the ward</button>` };
    const rows = lineup(s).map(l => {
      const r = results[l.slot];
      const mark = r === true ? `<span class="ok">✔ got it</span>` : r === false ? `<span class="no">✘ missed</span>` : "";
      return `<tr><td><strong>${l.slot}. ${l.label}</strong>${l.drawn ? ` <em>(${l.drawn} draw)</em>` : ""}<br><small>${l.note}</small></td>
        <td><button data-action="launch" data-key="${l.key}">Launch</button> ${extra[l.key] ?? ""}</td>
        <td><button data-action="score" data-slot="${l.slot}" data-ok="1">Got it</button> <button data-action="score" data-slot="${l.slot}" data-ok="0">Missed</button></td><td>${mark}</td></tr>`;
    }).join("");
    return `<p class="r1-score">Score: <strong>${score}</strong> of ${done} so far (10 launches). Party of <strong>${n}</strong>${s.party > 0 ? " (set by hand)" : " (counted)"}.
      Cut: <strong>${cut}</strong>+ advances. <button data-action="party">Party size</button> <button data-action="cut">Cut line</button> <button data-action="draw">Draw a new run</button></p>
      <table class="r1">${rows}</table>
      <p class="r1-btns"><button data-action="clear">Clear the lane</button> <button data-action="reset">Reset the score</button></p>
      <p><small>Launch at the top of each round (Snapshot mid-turn). Projectiles fly 10 ft up and cross the field one step per turn, so Mark
      and the like trigger as they move; anything still up when it reaches the far side is a miss. Health is set for the party on launch.
      Projectiles never fall Unconscious or Prone. Recording a result clears the lane.</small></p>
      <style>.edretnor-round1 table.r1 { width: 100%; } .edretnor-round1 td { padding: 3px 4px; vertical-align: middle; }
      .edretnor-round1 button { width: auto; padding: 1px 8px; } .edretnor-round1 .ok { color: #5c5; } .edretnor-round1 .no { color: #d66; }</style>`;
  }
  _replaceHTML(result, content) { content.innerHTML = result; }
  _onClose(options) { super._onClose?.(options); Round1Panel.instance = null; }

  static async #launch(event, target) {
    const key = target.dataset.key, info = INFO[key];
    await clearLaunch();
    const count = key === "hailshot" ? 2 * partySize() : info.count ?? 1;
    await launch(key, { count, hidden: !!info.hidden });
  }
  static async #draw() {
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Draw a new run" }, content: "<p>Draw new pool launches and clear the score?</p>", rejectClose: false });
    if (!ok) return; const d = await drawRun(); await gmNote(`Round 1 draws: ${d.combat.map(k => INFO[k].label).join(" and ")} (combat), ${d.support.map(k => INFO[k].label).join(" and ")} (support).`);
  }
  static async #party() {
    const s = state();
    const v = await foundry.applications.api.DialogV2.prompt({ window: { title: "Party size" }, content: `<p>Party size (0 counts the characters in the combat):</p><input type="number" name="n" min="0" max="8" value="${s.party ?? 0}">`,
      ok: { callback: (e, b) => Number(b.form.elements.n.value) }, rejectClose: false });
    if (v === null || v === undefined || Number.isNaN(v)) return; s.party = v; await save(s); this.render();
  }
  static async #cut() {
    const s = state();
    const v = await foundry.applications.api.DialogV2.prompt({ window: { title: "Cut line" }, content: `<p>Score needed to advance:</p><input type="number" name="n" min="0" max="10" value="${s.cut ?? 7}">`,
      ok: { callback: (e, b) => Number(b.form.elements.n.value) }, rejectClose: false });
    if (v === null || v === undefined || Number.isNaN(v)) return; s.cut = v; await save(s); this.render();
  }
  static async #score(event, target) {
    const s = state(), slot = Number(target.dataset.slot), ok = target.dataset.ok === "1", l = lineup(s)[slot - 1], cut = s.cut ?? 7;
    s.results = { ...(s.results ?? {}), [slot]: ok };
    let extra = "";
    if (l.key === "heartstone" && ok) {
      const st = actorFor("heartstone")?.getFlag(MODULE_ID, "r1");
      if (game.combat && st?.round != null) { s.heartstoneRounds = game.combat.round - st.round + 1; extra = ` The Heartstone took ${s.heartstoneRounds} round${s.heartstoneRounds === 1 ? "" : "s"}.`; }
    } else if (l.key === "heartstone") delete s.heartstoneRounds;
    await save(s); await clearLaunch();
    const score = Object.values(s.results).filter(Boolean).length, done = Object.keys(s.results).length;
    if (done === 10) {
      const hs = s.heartstoneRounds;
      extra += score >= cut ? " <strong>Through to the hunt.</strong>"
        : score === cut - 1 ? (hs != null && hs <= 2 ? ` One short, but the Heartstone broke in ${hs} round${hs === 1 ? "" : "s"}: <strong>through on the tiebreak.</strong>` : " One short without a fast Heartstone: <strong>cut</strong>; the party joins the Commons Cup.")
        : ` <strong>Cut</strong> (${cut} needed); the party joins the Commons Cup.`;
    }
    await gmNote(`<strong>Round 1:</strong> ${l.slot}. ${l.label} — ${ok ? "got it" : "missed"}. Score ${score} of ${done}.${extra}`);
    this.render();
  }
  static async #clear() { await clearLaunch(); }
  static async #reset() {
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Reset the score" }, content: "<p>Clear every Round 1 result (the draws stay)?</p>", rejectClose: false });
    if (!ok) return; const s = state(); s.results = {}; delete s.heartstoneRounds; await save(s); await clearLaunch(); this.render();
  }
}
