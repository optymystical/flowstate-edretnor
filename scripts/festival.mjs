import { onLevel } from "./levels.mjs";
// The festival activities on the Festival Market (project doc festival-layer, "Festival activities"). Each activity is a clickable marker
// on the market scene. A player clicks it; the GM's setting for that activity (Open, Ask, Closed, on the Festival panel) decides whether
// it runs. Contests use the system's own rolls, so trees, Festival Tokens and rerolls apply:
//  - checks and accuracy: the character and two festival regulars rolling d12s, best of 3 rounds (ties go to the character);
//  - fear: rooms that get harder (DC 10, 15, 20...), two regulars rolling d30s; fail and you flee; the last one in wins;
//  - damage and protection: one round of combat (a one-combatant combat on the market scene); damage dealt to the Breaking Post, or damage
//    taken from the Barrage, against two regulars' totals from a fixed band.
// A win pays 50 shards and the activity's Festival Token (once per character per activity), and a Commons Cup point if the team is cut.
const MODULE_ID = "flowstate-edretnor";
const SOCKET = `module.${MODULE_ID}`;
const G = 100;
const { DialogV2 } = foundry.applications.api;
const A = () => game.flowstate?.actions;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);
const roll = async f => (await new Roll(f).evaluate()).total;

// Where the markers (each on its activity's prop) and trial spots are, in squares (dev/maps/market.py STATIONS and "trial:" marks must match).
export const STATIONS = {
  spot: { name: "The Lantern Hunt", short: "Spot", test: "Spot (Perception)", kind: "check", check: "Perception", token: "perception", tokenName: "Lantern Token", at: [4.5, 27.3],
    blurb: "Paper lanterns hidden through the old quarter. Find them before the other two do." },
  stealth: { name: "Hedge Maze Hide-and-Seek", short: "Stealth", test: "Stealth", kind: "check", check: "Stealth", token: "stealth", tokenName: "Hedge Token", at: [11.7, 25.3],
    blurb: "Hide in the maze; the seekers count to fifty." },
  deception: { name: "The Masquerade", short: "Deception", test: "Deception", kind: "check", check: "Deception", token: "deception", tokenName: "Mask Token", at: [29.7, 23.1],
    blurb: "Fool three judges about who's behind your mask." },
  persuasion: { name: "The Crier's Stage", short: "Persuasion", test: "Persuasion", kind: "check", check: "Persuasion", token: "persuasion", tokenName: "Crier's Token", at: [22.5, 28.4],
    blurb: "Win the crowd's vote with a speech or a story." },
  initiative: { name: "The Bell Snatch", short: "Initiative", test: "Initiative", kind: "check", check: "Initiative", token: "initiative", tokenName: "Bell Token", at: [19.3, 23.0],
    blurb: "A bell drops; the first hand on it wins." },
  athletics: { name: "The Climbing Spire", short: "Athletics", test: "Athletics", kind: "check", check: "Athletics", token: "athletics", tokenName: "Spire Token", at: [34.2, 21.4],
    blurb: "A greased festival pole topped with ribbons." },
  accuracy: { name: "The Shooting Gallery", short: "Attack roll", test: "Attack roll", kind: "attack", token: "attack", tokenName: "Feather Token", at: [37.6, 15.0], ammo: 20,
    blurb: "Static targets, a taste of Round 1. Weapons, spells or Wonders: anything that makes an attack roll." },
  damage: { name: "The Breaking Post", short: "Damage", test: "Damage in one round", kind: "damage", token: "damage", tokenName: "Anvil Token", at: [4.4, 24.0],
    blurb: "One round to do as much damage as you can to an iron-banded post. The two regulars before you set the marks to beat." },
  protection: { name: "The Barrage", short: "Protection", test: "Damage taken in one round", kind: "protection", token: "protection", tokenName: "Bulwark Token", at: [29.7, 12.05],
    blurb: "Take your round to prepare, then stand in the chalk circle while the throwers let fly: three padded shots, no dodging. Least damage taken wins." },
  fortune: { name: "The Fortune-Teller", short: "Tarot", test: "A reading: Spot to read each card (DC 5, then 10, then 15)", kind: "fortune", token: null, tokenName: null, at: [31.1, 27.9], fee: 20,
    blurb: "Ask her anything. She turns three cards from a domain deck and says nothing you can hold her to." },
  fear: { name: "The Hall of Old Fears", short: "Fear", test: "Resisting Fear (Con, Will or Build)", kind: "fear", token: "fear", tokenName: "Ember Token", at: [38.8, 27.2],
    blurb: "A haunted walk staged with Mental effects. Each room is worse than the last; the last one still inside wins." }
};
// The fortune-teller's deck: one card for each Mental domain (system wonders, 10 Dream and 10 Nightmare). The meanings are vague on
// purpose; a reading is never a certainty, since the party can change what's coming.
export const DECK = {
  life: { name: "Life", dream: true, means: "Something lives that might not have. Healing; a life spared; a debt of breath." },
  order: { name: "Order", dream: true, means: "A rule holds, or a promise is kept. Structure; the law; things in their place." },
  beyond: { name: "Beyond", dream: true, means: "A door outward. Distance, a journey, a sign from far away, a view from above." },
  creation: { name: "Creation", dream: true, means: "Something is made. An answer built rather than found; a new beginning by hand." },
  peace: { name: "Peace", dream: true, means: "A truce, or the calm before or after. A hand offered; a quarrel that can end." },
  light: { name: "Light", dream: true, means: "Truth comes out. Something seen clearly; a secret that won't stay one." },
  adaptation: { name: "Adaptation", dream: true, means: "Bend so you don't break. Change to survive; the plan that has to give way." },
  earth: { name: "Earth", dream: true, means: "Solid ground. Home, foundations, endurance; what holds when the rest moves." },
  growth: { name: "Growth", dream: true, means: "Small becomes large. Patience rewarded; something tended slowly." },
  fortune: { name: "Fortune", dream: true, means: "The wheel turns. Luck, chance; nothing about the outcome is fixed yet." },
  death: { name: "Death", dream: false, means: "An ending. Something has to finish so something else can start." },
  chaos: { name: "Chaos", dream: false, means: "It comes apart. The unexpected; plans that won't survive the day." },
  below: { name: "Below", dream: false, means: "What's under. Buried things, hidden depths, a way down." },
  destruction: { name: "Destruction", dream: false, means: "Something breaks, by force. Fire, a fall, a wall that won't stand." },
  war: { name: "War", dream: false, means: "Sides are drawn. A fight coming; a rival; blood owed." },
  dark: { name: "Dark", dream: false, means: "What's hidden stays hidden. Night; a secret kept; a face behind a mask." },
  perfection: { name: "Perfection", dream: false, means: "One purpose, flawless and cruel. Obsession; the price of being the best." },
  sea: { name: "Sea", dream: false, means: "A tide that won't be held. Depths, drowning, being carried away." },
  stagnation: { name: "Stagnation", dream: false, means: "Nothing changes. Waiting too long; a habit that becomes a cage." },
  ruin: { name: "Ruin", dream: false, means: "After the fall. Loss, and what's left standing in it." }
};
// Fixed spreads: the same three cards for the same question, every time (the festival journal's fortune-teller page).
export const SPREADS = {
  city: { name: "The tournament, the festival, the city's future", asks: "How will the tournament go; will the festival end well; what's coming for Edretnor", cards: ["dark", "below", "fortune"],
    lines: ["A dark moon is rising over the lanterns.", "What waits under the stones is already awake.", "The wheel hasn't stopped. Hands can still turn it."],
    points: ["Something is hidden behind the celebration.", "The danger is beneath the city, and it's already here.", "It can be stopped, and the party can be the ones to stop it."] },
  cult: { name: "The cult, the chalk circles, the preacher, the caravans", asks: "Who's behind the chalk; what's in the caravans; who the preacher is for", cards: ["below", "death", "light"],
    lines: ["Many hands, one mouth, and it's hungry.", "Chalk on the stones, and the dead will answer it.", "Say it aloud in the square and it loses its teeth."],
    points: ["The Maw: many cells, one purpose.", "The circles are rites; the dead are part of them.", "Exposing it, loudly and early, is how it's beaten."] },
  king: { name: "The king, the royal box, the crown", asks: "Is the king all right; what's wrong in the royal box; who rules here", cards: ["order", "dark", "beyond"],
    lines: ["The crown sits where it should.", "The face beneath it is borrowed.", "The true one watches from somewhere you aren't looking."],
    points: ["The crown and the Guard are in their places.", "The king in the box is a double.", "The real king is elsewhere, and safe for now."] },
  final: { name: "The Final, the last round", asks: "What's the last round; what will we face at the end", cards: ["growth", "below", "life"],
    lines: ["Old roots, new branches.", "You'll go down with nothing in your hands.", "Something is kept alive behind glass, and it isn't grateful."],
    points: ["The theme.", "It's underground, and the gear is taken at the door.", "The specimen in the night garden."] },
  rivals: { name: "The other teams, our chances", asks: "Who will beat us; who should we watch; who can we trust", cards: ["war", "perfection", "peace"],
    lines: ["Four banners, and only one in front.", "The best of them would sooner break than lose.", "A hand offered across the line is worth more than the prize."],
    points: ["The field is close.", "The favorites: proud and dangerous when they're losing.", "Allies among the rivals (the Fire Walkers, the Halflings) matter later."] },
  college: { name: "The College apprentices, the Elves, officials", asks: "Can we trust the apprentices; what are the Elves up to", cards: ["dark", "order", "light"],
    lines: ["The friendliest smile at the table is a mask.", "A seal of office opened the gate.", "Watch who watches the Guard."],
    points: ["The sleeper among the apprentices.", "An official helped the cult in (the Sympathizer).", "The royal box lead: the Elven official watching the Royal Guard."] },
  missing: { name: "The missing people, the missing rival", asks: "Where did they go; will they come back", cards: ["below", "stagnation", "fortune"],
    lines: ["They're closer than the notices say. Under your feet.", "Waiting for the Watch won't bring anyone home.", "Not every story ends where it seems to. Look while you can."],
    points: ["They're in the city, underground.", "The Watch won't solve it in time.", "Following the lead while it's open is what counts; what's found is yours to decide."] },
  faith: { name: "The old faith, Paan, the temple, the Fire Walkers", asks: "Is the old faith true; what happened to Paan; why do they hate the Fire Walkers", cards: ["earth", "war", "light"],
    lines: ["The oldest faith in the city still stands on its own feet.", "The crowd has already picked who to blame.", "Every statue has ten fingers. Count them."],
    points: ["The old faith is real and rooted.", "Mob justice; the Fire Walkers are the scapegoats.", "The temple's door (the hunt): Paan's severed finger."] },
  guard: { name: "The Royal Guard, the run's last stretch", asks: "What closes the run; how do we protect our rider", cards: ["order", "destruction", "adaptation"],
    lines: ["A Guardsman closes the last stretch.", "Steel won't turn what he swings.", "Change what you wear, not how hard you fight."],
    points: ["Blackwell ends the Protection Run.", "His damage is Supernatural: ordinary armor won't stop it.", "Cold Iron, Silver, Shielding, Wards, Shrouds or temp HP will (the Watch quartermaster)."] }
};
const FORTUNE_DCS = [5, 10, 15];

const TRIAL_SPOTS = { damagePost: [4.4, 24.0], damageStand: [5.6, 24.0], protectionStand: [29.7, 17.3] };
// The regulars' fixed bands (tune from play): damage dealt in one round to the post (fixed dodge 6), damage taken from the Barrage.
export const BANDS = { damage: "5d20", protection: "6d10", shots: 3, shot: "3d10", fearRooms: [10, 15, 20, 25, 30], rivalCheck: "1d12", rivalFear: "1d30" };
const REGULARS = ["a dockhand", "a guild clerk", "a Halfling juggler", "a retired sergeant", "a baker's apprentice", "a river pilot", "a lamplighter",
  "a tanner", "a hedge-witch", "a stablehand", "a scribe from the College", "a caravan guard", "a fishwife", "a bell-ringer's nephew", "a goatherd"];

/* ---------------- state (world setting; the GM writes it) ---------------- */
const DEFAULT = { open: true, stations: {}, cut: false, cup: 0 };
export function registerFestivalSettings() {
  game.settings.register(MODULE_ID, "festival", { scope: "world", config: false, type: Object, default: DEFAULT,
    onChange: () => { drawStations(); FestivalPanel.instance?.render(); } });
  game.settings.register(MODULE_ID, "festivalTrial", { scope: "world", config: false, type: Object, default: {},
    onChange: () => { drawStations(); FestivalPanel.instance?.render(); } });
}
const state = () => ({ ...DEFAULT, ...foundry.utils.deepClone(game.settings.get(MODULE_ID, "festival") ?? {}) });
const save = s => game.settings.set(MODULE_ID, "festival", s);
/** "open", "ask" or "closed" for one activity (everything is closed while the festival is). New activities start on Ask. */
export const modeOf = (key, s = state()) => !s.open ? "closed" : s.stations?.[key] ?? "ask";
const marketScene = () => game.scenes.find(s => s.flags?.[MODULE_ID]?.market);

/* ---------------- talking to the GM ---------------- */
const pending = new Map();
/** Ask the active GM's client to do something; resolves with its answer (or null if no GM answers). */
async function askGM(type, data, timeout = 120000) {
  if (game.user === game.users.activeGM) return handle(type, data, game.user.id);
  if (!game.users.activeGM) { ui.notifications.warn("A GM has to be online for the festival."); return null; }
  const id = foundry.utils.randomID();
  return new Promise(resolve => {
    pending.set(id, resolve);
    game.socket.emit(SOCKET, { festival: "req", from: game.user.id, id, type, data });
    setTimeout(() => { if (pending.delete(id)) resolve(null); }, timeout);
  });
}
async function handle(type, data, from) {
  const user = game.users.get(from);
  if (type === "ask") {
    const st = STATIONS[data.key];
    return DialogV2.confirm({ window: { title: "Festival activity" }, rejectClose: false,
      content: `<p><strong>${esc(user?.name)}</strong> wants <strong>${esc(data.actor)}</strong> to try <strong>${esc(st?.name)}</strong> (${esc(st?.test)}). Allow it?</p>` });
  }
  if (type === "fortune") return dealCards(data, user);
  if (type === "trial") return startTrial(data.key, data.actorUuid, from);
  if (type === "finish") return finishTrial();
  if (type === "cup") { const s = state(); s.cup = (s.cup ?? 0) + 1; await save(s); return s.cup; }
  return null;
}
export function registerFestivalHooks() {
  Hooks.once("ready", () => game.socket.on(SOCKET, async msg => {
    if (msg?.festival === "req" && game.user === game.users.activeGM) {
      const result = await handle(msg.type, msg.data, msg.from);
      game.socket.emit(SOCKET, { festival: "res", to: msg.from, id: msg.id, result });
    } else if (msg?.festival === "res" && msg.to === game.user.id) {
      const r = pending.get(msg.id); if (r) { pending.delete(msg.id); r(msg.result); }
    }
  }));
  Hooks.on("canvasReady", drawStations);
  Hooks.on("canvasTearDown", () => { layer?.destroy({ children: true }); layer = null; });
  // A trial ends when its round does (the character ends their turn), or when the GM deletes its combat.
  Hooks.on("updateCombat", (combat, changes) => {
    if (game.user !== game.users.activeGM || !combat.flags?.[MODULE_ID]?.trial) return;
    if ((changes.round ?? 0) > 1) finishTrial();
  });
  Hooks.on("deleteCombat", combat => {
    if (game.user === game.users.activeGM && combat.flags?.[MODULE_ID]?.trial) finishTrial({ deleted: true });
  });
}

/* ---------------- the markers ---------------- */
let layer = null;
export function drawStations() {
  layer?.destroy({ children: true }); layer = null;
  if (!canvas?.ready || !canvas.scene?.flags?.[MODULE_ID]?.market || !canvas.interface) return;
  layer = new PIXI.Container();
  layer.eventMode = "passive"; layer.zIndex = 900;
  const s = state();
  const ring = { open: 0x5cb85c, ask: 0xe0a030, closed: 0x6a6a6a };
  const busy = trialState().key;
  for (const [key, st] of Object.entries(STATIONS)) {
    if (key === busy) continue;                         // a running trial's marker steps aside (the Breaking Post stands on its spot)
    const mode = modeOf(key, s);
    const c = new PIXI.Container();
    c.position.set(st.at[0] * G, st.at[1] * G);
    c.eventMode = "static"; c.cursor = "pointer";
    c.alpha = mode === "closed" && !game.user.isGM ? 0.55 : 1;
    const g = new PIXI.Graphics();
    if (typeof g.lineStyle === "function") g.lineStyle(6, ring[mode], 1).beginFill(0x2a2418, 0.92).drawCircle(0, 0, 24).endFill().lineStyle(0).beginFill(0xc9a45c, 1).drawCircle(0, 0, 9).endFill();
    else g.circle(0, 0, 24).fill({ color: 0x2a2418, alpha: 0.92 }).stroke({ width: 6, color: ring[mode] }).circle(0, 0, 9).fill({ color: 0xc9a45c });
    c.addChild(g);
    const T = foundry.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? PIXI.Text;
    const label = new T(`${st.name} (${st.short})${mode === "closed" ? "\nClosed" : mode === "ask" ? "\nAsk the GM" : ""}`, new PIXI.TextStyle({
      fontFamily: ["Signika", "serif"], fontSize: 20, fontWeight: "bold", fill: "#f4ead2", stroke: "#1e1812", strokeThickness: 5, align: "center" }));
    label.anchor?.set(0.5, 0); label.y = 28;
    c.addChild(label);
    c.hitArea = new PIXI.Circle(0, 0, 30);
    c.on("pointertap", ev => { ev.stopPropagation?.(); openStation(key); });
    if (game.user.isGM) c.on("rightclick", ev => { ev.stopPropagation?.(); cycleMode(key); });
    layer.addChild(c);
  }
  canvas.interface.addChild(layer);
  canvas.interface.sortChildren?.();
}
async function cycleMode(key) {
  const s = state(), next = { open: "ask", ask: "closed", closed: "open" }[s.stations?.[key] ?? "ask"];
  s.stations = { ...(s.stations ?? {}), [key]: next }; await save(s);
  ui.notifications.info(`${STATIONS[key].name}: ${next}.`);
}

/* ---------------- entering ---------------- */
/** The character this user plays the activity with: their assigned character, else a controlled token's actor they own. The GM picks. */
async function pickCharacter() {
  const own = game.user.character ?? canvas.tokens?.controlled?.find(t => t.actor?.isOwner && t.actor.type === "character")?.actor;
  if (own && !game.user.isGM) return own;
  const pcs = game.actors.filter(a => a.type === "character" && (game.user.isGM || a.isOwner));
  if (!pcs.length) { ui.notifications.warn("No character to enter."); return null; }
  if (pcs.length === 1) return pcs[0];
  const first = own?.id ?? pcs[0].id;
  const id = await DialogV2.prompt({ window: { title: "Who's entering?" }, rejectClose: false,
    content: `<div class="form-group"><label>Character</label><select name="a">${pcs.map(a => `<option value="${a.id}" ${a.id === first ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></div>`,
    ok: { label: "Choose", callback: (e, b) => b.form.elements.a.value } });
  return id ? game.actors.get(id) : null;
}
const wonBy = actor => actor?.getFlag?.(MODULE_ID, "festivalWins") ?? [];

/** A player (or the GM) clicked an activity's marker. */
export async function openStation(key) {
  const st = STATIONS[key]; if (!st) return;
  if (!A()) return ui.notifications.error("The festival activities need the Flow State system.");
  const mode = modeOf(key);
  if (mode === "closed" && !game.user.isGM) return ui.notifications.info(`${st.name} is closed right now.`);
  const actor = await pickCharacter(); if (!actor) return;
  const won = wonBy(actor).includes(key);
  const go = await DialogV2.confirm({ window: { title: st.name, icon: "fa-solid fa-flag" }, rejectClose: false, yes: { label: "Enter" }, no: { label: "Not now" },
    content: `<p><em>${esc(st.blurb)}</em></p><p><strong>Tests:</strong> ${esc(st.test)}.</p>
      ${st.fee ? `<p><strong>Her fee:</strong> ${st.fee} shards, paid when she turns the cards.</p>` : `<p><strong>Prize:</strong> 50 shards and a ${esc(st.tokenName)} (Advantage on that kind of roll, 3 uses)${st.ammo ? `, plus ${st.ammo} ammunition` : ""}.
      ${won ? `<br><strong>${esc(actor.name)} has already won this one:</strong> play for fun, no prize.` : ""}</p>`}
      ${mode === "ask" && !game.user.isGM && !st.fee ? "<p>The GM will be asked first.</p>" : ""}` });
  if (!go) return;
  if (st.kind === "fortune") return askFortune(actor, key);
  if (mode === "ask" && !game.user.isGM) {
    const ok = await askGM("ask", { key, actor: actor.name });
    if (!ok) return ui.notifications.info(`The GM said not now (${st.name}).`);
  }
  if (st.kind === "check" || st.kind === "attack") return bestOfThree(actor, key);
  if (st.kind === "fear") return hallOfFears(actor, key);
  const res = await askGM("trial", { key, actorUuid: actor.uuid });
  if (res?.error) ui.notifications.warn(res.error);
  else if (res?.ok) ui.notifications.info(`${st.name}: your round has started. End your turn when you're done.`);
}

/* ---------------- rolling with the system's dice ---------------- */
/** Run one of the system's rolls and read its result (its return value; older systems: the card it posts). */
async function captureResult(actor, fn) {
  let msg = null;
  const hook = Hooks.on("createChatMessage", m => { if (m.speaker?.actor === actor.id && m.author?.id === game.user.id) msg = m; });
  let ret;
  try { ret = await fn(); } finally { Hooks.off("createChatMessage", hook); }
  if (ret?.auto) return Infinity;                                   // an automatic success (a stat check)
  if (ret && Number.isFinite(ret.result)) return ret.result;          // system 0.109+: every roll returns { result, message }
  if (!msg) return null;
  if (/Automatic success/.test(msg.content)) return Infinity;
  const m = String(msg.content).match(/Result:\s*<strong>(\d+)<\/strong>/);
  if (m) return Number(m[1]);
  return msg.rolls?.[0]?.total ?? null;
}
const rollFor = (actor, st) => st.kind === "attack"
  ? captureResult(actor, () => A().rollAttackCheck(actor))
  : captureResult(actor, () => A().rollCheck(actor, st.check, { label: `${st.name}: ${st.check}` }));
const pickRegulars = n => { const pool = [...REGULARS]; return Array.from({ length: n }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); };

async function card(title, body) {
  return ChatMessage.create({ speaker: { alias: "The Festival" }, content: `<div class="edr-festival"><h3>${esc(title)}</h3>${body}</div>` });
}

/** Checks and accuracy: the character and two regulars (d12), best of 3 rounds; the highest roll takes a round, ties to the character. */
async function bestOfThree(actor, key) {
  const st = STATIONS[key], regs = pickRegulars(2), wins = [0, 0, 0], scores = [[], [], []], takers = [];
  for (let round = 1; round <= 9 && Math.max(...wins) < 2; round++) {
    const you = await rollFor(actor, st);
    if (you === null) return card(st.name, `<p>${esc(actor.name)} walked away after round ${round - 1}.</p>`);
    const r = [await roll(BANDS.rivalCheck), await roll(BANDS.rivalCheck)];
    const top = Math.max(you, ...r), w = you >= top ? 0 : r[0] >= r[1] ? 1 : 2;
    wins[w]++;
    [you, ...r].forEach((v, j) => scores[j].push(v));
    takers.push(w);
  }
  const won = wins[0] >= 2, names = [actor.name, ...regs];
  const head = `<tr><th></th>${takers.map((_, i) => `<th>R${i + 1}</th>`).join("")}<th>Won</th></tr>`;
  const rows = names.map((n, j) => `<tr${j === 0 ? ' class="you"' : ""}><th>${esc(n)}</th>${scores[j].map((v, i) =>
    `<td${takers[i] === j ? ' class="win"' : ""}>${v}</td>`).join("")}<td class="tot">${wins[j]}</td></tr>`).join("");
  await card(st.name, `<p class="edr-sub">Best of 3 against two regulars (d12s). The highest roll takes the round.</p>
    <table class="edr-score">${head}${rows}</table>
    <p class="edr-result">${won ? `${esc(actor.name)} wins!` : `${esc(regs[wins[1] >= 2 ? 0 : 1])} wins.`}</p>`);
  if (won) await award(actor, key);
}

/** Fear: rooms of rising difficulty; everyone still inside rolls; below the room's number, you flee. The last one in wins. */
async function hallOfFears(actor, key) {
  const st = STATIONS[key], regs = pickRegulars(2);
  const eff = actor.system?.derived?.effective ?? {};
  const best = ["con", "will", "build"].sort((a, b) => (eff[b]?.die ?? 0) - (eff[a]?.die ?? 0))[0];
  const label = { con: "Constitution", will: "Willpower", build: "Build" };
  const stat = await DialogV2.prompt({ window: { title: `${st.name}: resist with` }, rejectClose: false,
    content: `<div class="form-group"><label>Stat</label><select name="s">${["con", "will", "build"].map(k => `<option value="${k}" ${k === best ? "selected" : ""}>${label[k]} (d${eff[k]?.die ?? "?"})</option>`).join("")}</select></div>`,
    ok: { label: "Go in", callback: (e, b) => b.form.elements.s.value } });
  if (!stat) return;
  let inside = [true, true, true];
  const rooms = [], cells = [[], [], []];
  let winner = null;
  for (let i = 0; winner === null && i < 12; i++) {
    const dc = BANDS.fearRooms[i] ?? BANDS.fearRooms.at(-1) + 5 * (i - BANDS.fearRooms.length + 1);
    const res = [null, null, null];
    if (inside[0]) { res[0] = await captureResult(actor, () => A().rollStatCheck(actor, stat)); if (res[0] === null) return card(st.name, `<p>${esc(actor.name)} turned back at the door.</p>`); }
    for (const j of [1, 2]) if (inside[j]) res[j] = await roll(BANDS.rivalFear);
    const pass = res.map((r, j) => inside[j] && r >= dc);
    rooms.push(dc);
    res.forEach((r, j) => cells[j].push(r === null ? `<td class="out"></td>`
      : `<td class="${pass[j] ? "pass" : "fled"}">${r === Infinity ? "✓" : r}</td>`));
    if (pass.some(Boolean)) inside = pass;
    else {   // everyone left failed this room: the highest roll among them wins (ties to the character)
      const top = Math.max(...res.filter(r => r !== null));
      winner = res[0] === top ? 0 : res.findIndex(r => r === top);
      break;
    }
    const left = inside.filter(Boolean).length;
    if (left === 1) winner = inside.indexOf(true);
    else if (!inside[0]) winner = inside.indexOf(true);   // the character fled while a regular stayed: a regular wins
  }
  const name = j => j === 0 ? esc(actor.name) : esc(regs[j - 1]);
  const head = `<tr><th>Needs</th>${rooms.map(dc => `<th>${dc}</th>`).join("")}</tr>`;
  const rows = [0, 1, 2].map(j => `<tr${j === 0 ? ' class="you"' : ""}><th>${name(j)}</th>${cells[j].join("")}</tr>`).join("");
  await card(st.name, `<p class="edr-sub">${esc(actor.name)} resists with ${label[stat]}; two regulars roll d30s. Each room needs the number at the top; a red roll flees.</p>
    <table class="edr-score">${head}${rows}</table>
    <p class="edr-result">${winner === 0 ? `${name(0)} wins!` : `${name(winner ?? 1)} is the last one in.`}</p>`);
  if (winner === 0) await award(actor, key);
}

/* ---------------- the fortune-teller ---------------- */
const cardHTML = (key, extra = "") => { const c = DECK[key]; return `<div class="edr-card ${c?.dream ? "dream" : "nightmare"}"><div class="edr-card-kind">${c?.dream ? "Dream" : "Nightmare"}</div><div class="edr-card-name">${esc(c?.name ?? key)}</div>${extra}</div>`; };
const CARD_CSS = `<style>.edr-cards { display: flex; gap: 8px; justify-content: center; margin: 6px 0; }
  .edr-card { width: 120px; min-height: 170px; border-radius: 8px; padding: 8px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;
    border: 3px solid #c9a45c; box-shadow: inset 0 0 0 2px #2a2418; color: #f4ead2; font-family: Signika, serif; }
  .edr-card.dream { background: linear-gradient(160deg, #3a5a8a, #1e2c48); } .edr-card.nightmare { background: linear-gradient(160deg, #5a2a5a, #241228); }
  .edr-card-kind { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; opacity: .8; } .edr-card-name { font-size: 20px; font-weight: bold; }
  .edr-card button { width: 100%; } .edr-card .ok { color: #9f9; } .edr-card .no { color: #f99; } .edr-card.unread { filter: saturate(.6); }</style>`;

/** A player asks the fortune-teller a question; the GM deals three cards; the player then tries to read them. */
async function askFortune(actor, key) {
  const st = STATIONS[key];
  const have = Number(actor.system.currency?.c0) || 0;
  if (have < st.fee) return ui.notifications.warn(`${actor.name} needs ${st.fee} shards for a reading.`);
  const question = await DialogV2.prompt({ window: { title: st.name }, rejectClose: false,
    content: `<p>What does ${esc(actor.name)} ask her?</p><textarea name="q" rows="3" style="width:100%"></textarea><p><small>Only you and the GM see the question.</small></p>`,
    ok: { label: "Ask", callback: (e, b) => b.form.elements.q.value.trim() } });
  if (!question) return;
  ui.notifications.info("She shuffles the deck...");
  const res = await askGM("fortune", { actor: actor.name, actorUuid: actor.uuid, question }, 15 * 60000);
  if (!res?.cards?.length) return ui.notifications.info("She waves you away. No reading today.");
  await actor.update({ "system.currency.c0": Math.max(0, (Number(actor.system.currency?.c0) || 0) - st.fee) });
  await ChatMessage.create({ speaker: { alias: st.name }, whisper: [...new Set([...gmIds(), game.user.id])],
    content: `<div class="edr-festival"><p><strong>${esc(actor.name)}</strong> asks: <em>${esc(question)}</em></p><p>She turns three cards: <strong>${res.cards.map(k => esc(DECK[k]?.name ?? k)).join(", ")}</strong>${res.spread ? ` (the ${esc(SPREADS[res.spread]?.name ?? "")} spread)` : ""}.</p></div>` });
  new FortuneReading(actor, question, res.cards, res.spread).render({ force: true });
}

/** The GM's side: three cards for the question (a fixed spread, or any three), or turn them away. */
async function dealCards(data, user) {
  const opts = Object.entries(DECK).map(([k, c]) => `<option value="${k}">${esc(c.name)} (${c.dream ? "Dream" : "Nightmare"})</option>`).join("");
  const sel = i => `<div class="form-group"><label>Card ${i + 1} (DC ${FORTUNE_DCS[i]})</label><select name="c${i}">${opts}</select></div>`;
  const spreads = Object.entries(SPREADS).map(([k, sp]) => `<option value="${k}" title="${esc(sp.asks)}">${esc(sp.name)}: ${sp.cards.map(c => DECK[c].name).join(", ")}</option>`).join("");
  const out = await DialogV2.wait({ window: { title: "The Fortune-Teller: deal three cards" }, rejectClose: false, position: { width: 480 },
    content: `<p><strong>${esc(user?.name)}</strong> asks for <strong>${esc(data.actor)}</strong>:</p><blockquote>${esc(data.question)}</blockquote>
      <div class="form-group"><label>Fixed spread</label><select name="spread"><option value="">None: deal the three below</option>${spreads}</select></div>
      ${[0, 1, 2].map(sel).join("")}
      <p><small>A fixed spread overrides the three cards. Meanings and the spreads' lines are in the festival journal (Appendix: the fortune-teller).
      The player reads the cards in order (Spot, DC 5, 10, 15); a miss ends the reading. Each result comes back to you to answer.</small></p>`,
    buttons: [{ action: "deal", label: "Deal", default: true, callback: (e, b) => {
      const f = b.form.elements, spread = f.spread.value;
      return spread ? { cards: SPREADS[spread].cards, spread } : { cards: [f.c0.value, f.c1.value, f.c2.value], spread: null };
    } }, { action: "no", label: "Turn them away", callback: () => null }] });
  return out ?? null;
}

class FortuneReading extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = { tag: "section", classes: ["edretnor-fortune"], window: { title: "The Fortune-Teller's cards", icon: "fa-solid fa-moon" },
    position: { width: 440, height: "auto" }, actions: { read: FortuneReading.#read } };
  constructor(actor, question, cards, spread) { super(); Object.assign(this, { actor, question, cards, spread, results: [], over: false }); }
  async _renderHTML() {
    const next = this.results.length;
    const cards = this.cards.map((k, i) => {
      const r = this.results[i];
      const extra = r ? `<div class="${r.ok ? "ok" : "no"}">${r.ok ? "Read" : "It blurs"} (${r.roll} vs ${FORTUNE_DCS[i]})</div>`
        : i === next && !this.over ? `<button data-action="read">Read it (Spot, DC ${FORTUNE_DCS[i]})</button>` : `<div><small>DC ${FORTUNE_DCS[i]}</small></div>`;
      return cardHTML(k, extra).replace("edr-card ", `edr-card ${r?.ok ? "" : "unread "}`);
    }).join("");
    const done = this.over || this.results.length === 3;
    return `${CARD_CSS}<p><em>${esc(this.question)}</em></p><div class="edr-cards">${cards}</div>
      <p><small>${done ? "The reading is over. What the cards meant is for the GM to tell." : "Read them in order. Each card is harder to read than the last; miss one and the rest stay closed."}</small></p>`;
  }
  _replaceHTML(result, content) { content.innerHTML = result; }
  static async #read() {
    const i = this.results.length; if (this.over || i >= 3) return;
    const roll = await captureResult(this.actor, () => A().rollCheck(this.actor, "Perception", { label: `Reading the ${DECK[this.cards[i]]?.name} card (DC ${FORTUNE_DCS[i]})` }));
    if (roll === null) return;
    const ok = roll >= FORTUNE_DCS[i];
    this.results.push({ ok, roll });
    if (!ok) this.over = true;
    const sp = SPREADS[this.spread], line = ok && sp ? `<br>She says: <em>${esc(sp.lines[i])}</em><br>It points to: ${esc(sp.points[i])}` : "";
    await ChatMessage.create({ speaker: { alias: "The Fortune-Teller" }, whisper: gmIds(),
      content: `<div class="edr-festival"><p><strong>${esc(this.actor.name)}</strong> ${ok ? "reads" : "can't read"} card ${i + 1}, <strong>${esc(DECK[this.cards[i]]?.name)}</strong> (${roll} vs DC ${FORTUNE_DCS[i]}).
        ${ok ? `<br>Meaning: <em>${esc(DECK[this.cards[i]]?.means)}</em>${line}<br>Tell them what they see.` : " The reading ends here."}</p></div>` });
    this.render();
  }
}

/* ---------------- damage and protection: a one-round trial (runs on the GM's client) ---------------- */
const trialState = () => foundry.utils.deepClone(game.settings.get(MODULE_ID, "festivalTrial") ?? {});
const px = ([x, y]) => ({ x: Math.round((x - 0.5) * G), y: Math.round((y - 0.5) * G) });

async function startTrial(key, actorUuid, userId) {
  const st = STATIONS[key], actor = await fromUuid(actorUuid), scene = marketScene();
  if (!actor || !scene) return { error: "The Festival Market scene isn't in this world." };
  const t = trialState();
  if (t.key && game.combats.get(t.combatId)) return { error: `${STATIONS[t.key].name} is in use: wait for the round there to finish.` };
  const tok = scene.tokens.find(x => x.actorId === actor.id);
  if (!tok) return { error: `Put ${actor.name}'s token on the Festival Market first.` };
  await tok.update(px(key === "damage" ? TRIAL_SPOTS.damageStand : TRIAL_SPOTS.protectionStand), { flowstateThrow: true });
  let post = null;
  if (key === "damage") {
    const postActor = game.actors.find(a => a.flags?.[MODULE_ID]?.key === "festival-post");
    if (!postActor) return { error: "The Breaking Post actor is missing: re-import the Adventure." };
    const td = await postActor.getTokenDocument(px(TRIAL_SPOTS.damagePost));
    [post] = await scene.createEmbeddedDocuments("Token", [onLevel(td.toObject(), scene)]);
  }
  const combat = await Combat.create({ scene: scene.id, active: true, flags: { [MODULE_ID]: { trial: key } } });
  await combat.createEmbeddedDocuments("Combatant", [{ tokenId: tok.id, sceneId: scene.id, actorId: actor.id, initiative: 1 }]);
  await combat.startCombat();
  const wear = Object.fromEntries(actor.items.filter(i => i.system?.wear !== undefined).map(i => [i.id, i.system.wear]));
  await game.settings.set(MODULE_ID, "festivalTrial", { key, actorUuid, userId, combatId: combat.id, postId: post?.id ?? null,
    postHp: post?.actor?.system?.hp?.value ?? null, hp: actor.system.hp?.value ?? 0, wear });
  await card(st.name, key === "damage"
    ? `<p>${esc(actor.name)} steps up to the post. <strong>One round:</strong> hit it with everything, then end the turn.</p>`
    : `<p>${esc(actor.name)} has <strong>one round</strong> to prepare (Wards, Shields, a stance...). When the turn ends, the throwers let fly: ${BANDS.shots} shots of ${BANDS.shot}, no dodging.</p>`);
  return { ok: true };
}

/** End the running trial: count it, compare with the regulars, put everything back. */
export async function finishTrial({ deleted = false } = {}) {
  if (game.user !== game.users.activeGM) return askGM("finish", {});
  const t = trialState(); if (!t.key) return null;
  await game.settings.set(MODULE_ID, "festivalTrial", {});        // first, so a second call does nothing
  const st = STATIONS[t.key], actor = await fromUuid(t.actorUuid), scene = marketScene(), regs = pickRegulars(2);
  let you = 0;
  if (t.key === "damage") {
    const post = scene?.tokens.get(t.postId);
    you = Math.max(0, (t.postHp ?? 0) - (post?.actor?.system?.hp?.value ?? t.postHp ?? 0));
    if (post) await post.delete();
  } else if (actor) {
    const before = actor.system.hp?.value ?? 0, shots = [];
    for (let i = 0; i < BANDS.shots; i++) {
      const n = await roll(BANDS.shot); shots.push(n);
      await A().applyDamage(actor, n, "physical", { archetype: "martial" });
    }
    you = Math.max(0, before - (actor.system.hp?.value ?? before));
    // The festival's healers: HP and gear back to how they were (Energy, Wards and other spent things stay spent).
    await actor.update({ "system.hp.value": t.hp });
    const wear = Object.entries(t.wear ?? {}).filter(([id]) => actor.items.get(id)).map(([_id, w]) => ({ _id, "system.wear": w }));
    if (wear.length) await actor.updateEmbeddedDocuments("Item", wear);
  }
  if (!deleted) await game.combats.get(t.combatId)?.delete();
  if (!actor) return null;
  const r = [await roll(t.key === "damage" ? BANDS.damage : BANDS.protection), await roll(t.key === "damage" ? BANDS.damage : BANDS.protection)];
  const won = t.key === "damage" ? you >= Math.max(...r) : you <= Math.min(...r);
  const winJ = won ? 0 : t.key === "damage" ? (r[0] >= r[1] ? 1 : 2) : (r[0] <= r[1] ? 1 : 2);
  const rows = [[actor.name, you], [regs[0], r[0]], [regs[1], r[1]]].map(([n, v], j) =>
    `<tr${j === 0 ? ' class="you"' : ""}><th>${esc(n)}</th><td${j === winJ ? ' class="win"' : ""}>${v}</td></tr>`).join("");
  await card(st.name, `<p class="edr-sub">${t.key === "damage" ? "Most damage in one round wins." : "Least damage taken wins."}</p>
    <table class="edr-score"><tr><th></th><th>${t.key === "damage" ? "Dealt" : "Taken"}</th></tr>${rows}</table>
    <p class="edr-result">${won ? `${esc(actor.name)} wins!` : `${esc(regs[winJ - 1])} wins.`}${t.key === "protection" ? " <span>The festival's healers patch everyone up.</span>" : ""}</p>`);
  if (won) await award(actor, t.key);
  return { ok: true };
}

/* ---------------- the prize ---------------- */
// The system's Festival Token for each kind (docs/PACK_IDS.md, token.<kind>); the unmarked token is the fallback.
const TOKEN_UUIDS = {
  perception: "Compendium.flowstate.consumables.Item.zAWENXSJFGf7IW2F", athletics: "Compendium.flowstate.consumables.Item.EdFkBB3aV7846Mo1",
  deception: "Compendium.flowstate.consumables.Item.JYEq5Fq0bANsFQl3", persuasion: "Compendium.flowstate.consumables.Item.xoqFrmPlSvLL2JMR",
  stealth: "Compendium.flowstate.consumables.Item.H8uwMqGvKHItPl72", initiative: "Compendium.flowstate.consumables.Item.Z27ZMFXHoAYuG151",
  fear: "Compendium.flowstate.consumables.Item.Kw2FdIZAEMExtUyE", attack: "Compendium.flowstate.consumables.Item.aXimoqRNd9VRwYq8",
  damage: "Compendium.flowstate.consumables.Item.9YIKIIXkwnLfFbpE", protection: "Compendium.flowstate.consumables.Item.aF6F2BscXSEKQBR5"
};
const TOKEN_UUID = "Compendium.flowstate.consumables.Item.mXQdpX5MRZIQVv5R";
const AMMO = ["rapid", "assault", "blast", "longshot"];
async function award(actor, key) {
  const st = STATIONS[key];
  if (wonBy(actor).includes(key)) return card(st.name, `<p>${esc(actor.name)} has won this before: the glory, but no prize this time.</p>`);
  await actor.setFlag(MODULE_ID, "festivalWins", [...wonBy(actor), key]);
  const c0 = Number(actor.system.currency?.c0) || 0;
  await actor.update({ "system.currency.c0": c0 + 50 });
  const items = [];
  const base = (await fromUuid(TOKEN_UUIDS[st.token] ?? TOKEN_UUID)) ?? (await fromUuid(TOKEN_UUID));
  if (base) { const d = base.toObject(); delete d._id; d.name = st.tokenName; d.system.checkType = st.token; items.push(d); }
  if (st.ammo) {
    const type = actor.items.find(i => i.type === "weapon" && i.system?.equipped && AMMO.includes(i.system.weaponType))?.system.weaponType;
    if (type) items.push({ name: `${type[0].toUpperCase()}${type.slice(1)} Ammunition`, type: "gear", system: { base: `ammo.${type}`, overrides: [], quantity: st.ammo } });
  }
  if (items.length) await actor.createEmbeddedDocuments("Item", items);
  const s = state();
  let cup = "";
  if (s.cut) { const n = await askGM("cup", {}); if (n) cup = ` The team scores a Commons Cup point (${n} so far).`; }
  await card(st.name, `<p>${esc(actor.name)} takes <strong>50 shards</strong> and a <strong>${esc(st.tokenName)}</strong>${items.length > 1 ? ` and ${st.ammo} ammunition` : ""}.${cup}</p>`);
}

/* ---------------- the GM's panel ---------------- */
export class FestivalPanel extends foundry.applications.api.ApplicationV2 {
  static instance = null;
  static DEFAULT_OPTIONS = {
    id: "edretnor-festival-panel", tag: "section", classes: ["edretnor-festival"],
    window: { title: "Festival Activities", icon: "fa-solid fa-flag", resizable: true },
    position: { width: 560, height: 640 },
    actions: { mode: FestivalPanel.#mode, all: FestivalPanel.#all, open: FestivalPanel.#open, cut: FestivalPanel.#cut, cup: FestivalPanel.#cup, finish: () => finishTrial(), scene: FestivalPanel.#scene }
  };
  static open() { if (!game.user.isGM) return ui.notifications.warn("The Festival panel is for the GM."); (FestivalPanel.instance ??= new FestivalPanel()).render({ force: true }); return FestivalPanel.instance; }
  async _renderHTML() {
    const s = state(), t = trialState();
    const seg = (key, cur) => `<span class="efp-seg">${["open", "ask", "closed"].map(m =>
      `<button type="button" data-action="mode" data-key="${key}" data-mode="${m}" class="${cur === m ? `on ${m}` : ""}">${m[0].toUpperCase()}${m.slice(1)}</button>`).join("")}</span>`;
    const rows = Object.entries(STATIONS).map(([key, st]) => `<div class="efp-row"><div><strong>${esc(st.name)}</strong><br><small>${esc(st.test)}</small></div>${seg(key, s.stations?.[key] ?? "ask")}</div>`).join("");
    return `<div class="efp">
      <div class="efp-bar"><span>The festival is <strong>${s.open ? "open" : "closed"}</strong>.</span>
        <button type="button" data-action="open">${s.open ? "Close it" : "Open it"}</button></div>
      <div class="efp-bar"><span>Set every activity:</span><span class="efp-seg">
        <button type="button" data-action="all" data-mode="open">Open</button><button type="button" data-action="all" data-mode="ask">Ask</button><button type="button" data-action="all" data-mode="closed">Closed</button></span></div>
      <div class="efp-list">${rows}</div>
      <div class="efp-bar"><span><strong>Commons Cup:</strong> ${s.cut ? `the party is in it, with <strong>${s.cup ?? 0}</strong> points (3 reaches the final).` : "the party hasn't been cut."}</span>
        <button type="button" data-action="cut">${s.cut ? "Not in the Cup" : "The party was cut"}</button> <button type="button" data-action="cup">Set points</button></div>
      ${t.key ? `<div class="efp-bar"><span><strong>Running:</strong> ${esc(STATIONS[t.key].name)}.</span> <button type="button" data-action="finish">End it now</button></div>` : ""}
      <div class="efp-bar"><button type="button" data-action="scene">Open the market scene</button></div>
      <p class="efp-note">Players click a marker on the Festival Market. <em>Open</em> runs it; <em>Ask</em> asks you first; <em>Closed</em> refuses.
      Right-click a marker to cycle it. Each character can win each activity once (50 shards and its token).</p>
      </div>
      <style>
      .edretnor-festival .window-content { overflow-y: auto; padding: 8px 10px; }
      .edretnor-festival .efp { display: flex; flex-direction: column; gap: 6px; }
      .edretnor-festival .efp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
      .edretnor-festival .efp-bar > span:first-child { flex: 1 1 auto; }
      .edretnor-festival button { flex: 0 0 auto; width: auto; height: auto; min-height: 0; line-height: 1.5; margin: 0; padding: 2px 10px; white-space: nowrap; }
      .edretnor-festival .efp-list { display: flex; flex-direction: column; border-top: 1px solid rgba(128,128,128,.35); }
      .edretnor-festival .efp-row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; padding: 4px 2px; border-bottom: 1px solid rgba(128,128,128,.35); }
      .edretnor-festival .efp-seg { display: inline-flex; }
      .edretnor-festival .efp-seg button { border-radius: 0; }
      .edretnor-festival .efp-seg button:first-child { border-radius: 4px 0 0 4px; } .edretnor-festival .efp-seg button:last-child { border-radius: 0 4px 4px 0; }
      .edretnor-festival .efp-seg button.on.open { background: #4f7a3a; color: #fff; } .edretnor-festival .efp-seg button.on.ask { background: #a8781e; color: #fff; }
      .edretnor-festival .efp-seg button.on.closed { background: #5a5a5a; color: #fff; }
      .edretnor-festival .efp-note { font-size: 12px; opacity: .8; margin: 4px 0 0; }
      </style>`;
  }
  _replaceHTML(result, content) { content.innerHTML = result; }
  _onClose(options) { super._onClose?.(options); FestivalPanel.instance = null; }
  static async #mode(event, target) { const s = state(); s.stations = { ...(s.stations ?? {}), [target.dataset.key]: target.dataset.mode }; await save(s); }
  static async #all(event, target) { const s = state(); s.stations = Object.fromEntries(Object.keys(STATIONS).map(k => [k, target.dataset.mode])); await save(s); }
  static async #open() { const s = state(); s.open = !s.open; await save(s); }
  static async #cut() { const s = state(); s.cut = !s.cut; await save(s); }
  static async #cup() {
    const s = state();
    const v = await DialogV2.prompt({ window: { title: "Commons Cup points" }, rejectClose: false, content: `<input type="number" name="n" min="0" value="${s.cup ?? 0}">`,
      ok: { callback: (e, b) => Number(b.form.elements.n.value) } });
    if (Number.isFinite(v)) { s.cup = v; await save(s); }
  }
  static async #scene() { await marketScene()?.view(); }
}
