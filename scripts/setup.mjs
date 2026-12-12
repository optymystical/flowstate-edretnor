// The GM's setup tools: roll a run's variables, stock the festival market's shops each morning, and the Conservatory's lights.
import { onLevel, offLevel } from "./levels.mjs";
import { draw, findTable, newCrawl } from "./crawl-panel.mjs";
import { drawRun } from "./round1.mjs";

const MODULE_ID = "flowstate-edretnor";
const { DialogV2 } = foundry.applications.api;
const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);

/** Draw a table quietly (no chat card); returns the result names. Resets tables that draw without replacement first if asked. */
async function quiet(key, n = 1, { reset = false } = {}) {
  const table = findTable(key); if (!table) return [`(missing table ${key})`];
  if (reset && !table.replacement) await table.resetResults();
  const out = [];
  for (let i = 0; i < n; i++) { const { results } = await table.draw({ displayChat: false }); out.push(...results.map(r => r.name || r.text || "")); }
  return out;
}
const roll = async f => (await new Roll(f).evaluate()).total;

// ---- the festival market's shops (src/actors/shops.mjs; the system's game.flowstate.shops, 0.107+) ----
const shopActor = key => game.actors.find(a => a.type === "shop" && a.flags?.[MODULE_ID]?.shop === key);

// Where the shop tokens go on the Festival Market, in pixels (the "token:" marks in dev/maps/market.py). LAYOUT goes up when they change:
// a scene laid out under an older one has its shop tokens moved (and extras removed) once; otherwise only missing tokens are added, so a
// GM who moves a shop keeps it where they put it.
const SHOP_SPOTS = [{ shop: "market", x: 920, y: 1540 }, { shop: "smith", x: 780, y: 425 }, { shop: "jeweler", x: 1700, y: 350 },
  { shop: "apothecary", x: 2650, y: 350 }, { shop: "watch", x: 3720, y: 450 }];
const LAYOUT = 2;

/**
 * Put the shops' tokens on the Festival Market scene. Runs after import, on a GM's ready, and with Setup and Market Morning. Returns how
 * many it placed or moved.
 */
export async function placeShopTokens({ notify = false } = {}) {
  if (!game.user.isGM) return 0;
  const scene = game.scenes.find(s => s.flags?.[MODULE_ID]?.market);
  if (!scene) { if (notify) ui.notifications.warn("Edretnor: the Festival Market scene isn't in this world."); return 0; }
  const relayout = (scene.flags[MODULE_ID].shopLayout ?? 0) < LAYOUT;
  const create = [], update = [], remove = [];
  for (const key of new Set(SHOP_SPOTS.map(p => p.shop))) {
    const actor = shopActor(key); if (!actor) continue;
    const spots = SHOP_SPOTS.filter(p => p.shop === key), have = scene.tokens.filter(t => t.actorId === actor.id);
    for (const [i, { x, y }] of spots.entries()) {
      const t = have[i];
      if (!t) create.push(onLevel((await actor.getTokenDocument({ x, y })).toObject(), scene));
      else if (relayout) update.push({ _id: t.id, x, y, displayName: CONST.TOKEN_DISPLAY_MODES.ALWAYS, ...(offLevel(t, scene) ? onLevel({}, scene) : {}) });
      else if (offLevel(t, scene)) update.push(onLevel({ _id: t.id }, scene));     // made before 0.11.2 on a level this scene doesn't have
    }
    if (relayout) remove.push(...have.slice(spots.length).map(t => t.id));
  }
  if (remove.length) await scene.deleteEmbeddedDocuments("Token", remove);
  if (update.length) await scene.updateEmbeddedDocuments("Token", update);
  if (create.length) await scene.createEmbeddedDocuments("Token", create);
  if (relayout) await scene.setFlag(MODULE_ID, "shopLayout", LAYOUT);
  const n = create.length + update.length;
  console.log(`${MODULE_ID} | shop tokens: ${create.length} placed, ${update.length} moved, ${remove.length} removed`);
  if (notify) ui.notifications.info(n || remove.length ? `Edretnor: shop tokens placed (${create.length}), moved (${update.length}), removed (${remove.length}).` : "Edretnor: the shop tokens are already on the Festival Market.");
  return n;
}

/** The stock rows one drawn result stands for: its own flags.flowstate.shop, an inner table rolled, or an Item to copy. */
async function rowsOf(result) {
  const want = result.flags?.flowstate?.shop;
  if (want?.key) return [{ key: want.key, grade: want.grade ?? 1, quantity: want.quantity ?? 1 }];
  const doc = result.documentUuid ? await fromUuid(result.documentUuid) : null;
  if (doc?.documentName === "RollTable") {
    const { results } = await doc.roll();
    return (await Promise.all(results.map(rowsOf))).flat();
  }
  if (doc?.documentName === "Item") return [{ uuid: doc.uuid }];
  return [];
}
/** Draw a table n times without repeats (when it draws without replacement) and turn the results into stock rows. */
async function drawRows(key, n) {
  const table = findTable(key); if (!table) return [];
  if (!table.replacement) await table.resetResults();
  const rows = [];
  for (let i = 0; i < n; i++) {
    const { results } = await table.draw({ displayChat: false, recursive: false });
    for (const r of results) rows.push(...await rowsOf(r));
  }
  return rows;
}

/**
 * One morning at the market: the smith's Uncommon rack (4 draws, no repeats, Grade 5), the jeweler's 1d3 Common gems, and the
 * apothecary's potions (1d4 of each Lesser, 1d2 of each regular; Greater on show, by commission). Replaces yesterday's stock on those three
 * shops; the market stalls and the Watch quartermaster keep theirs. Whispers the GM what's on the shelves.
 */
export async function marketMorning({ post = true } = {}) {
  if (!game.user.isGM) return "";
  const shops = game.flowstate?.shops;
  if (!shops) { ui.notifications.error("Edretnor: the market needs Flow State system 0.107 or later (its shops)."); return ""; }
  const smith = shopActor("smith"), jeweler = shopActor("jeweler"), apothecary = shopActor("apothecary");
  if (!smith || !jeweler || !apothecary) { ui.notifications.warn("Edretnor: import the Adventure's Festival Market shops first."); return ""; }
  await placeShopTokens();
  await shops.stock(smith, await drawRows("market-uncommon-rack", 4), { replace: true });
  await shops.stock(jeweler, await drawRows("gem-common", await roll("1d3")), { replace: true });
  const [lh, le, h, e] = [await roll("1d4"), await roll("1d4"), await roll("1d2"), await roll("1d2")];
  await shops.stock(apothecary, [
    { key: "potion.healthLesser", quantity: lh }, { key: "potion.energyLesser", quantity: le },
    { key: "potion.health", quantity: h }, { key: "potion.energy", quantity: e },
    { key: "potion.healthGreater", quantity: 1, buyable: false }, { key: "potion.energyGreater", quantity: 1, buyable: false }
  ], { replace: true });
  const shelf = a => a.items.map(i => `${i.name}${i.system.grade > 1 ? ` (Grade ${i.system.grade})` : ""}`).join("; ") || "nothing";
  const link = a => `@UUID[${a.uuid}]{${a.name}}`;
  const html = `<h3>The market this morning</h3><p><strong>${link(smith)}, the Uncommon rack:</strong> ${shelf(smith)}.</p>
    <p><strong>${link(jeweler)}:</strong> ${shelf(jeweler)}.</p>
    <p><strong>${link(apothecary)}:</strong> ${lh} Lesser Health, ${le} Lesser Energy, ${h} Health, ${e} Energy. Greater potions by commission (on show; hand them over the next morning).</p>`;
  if (post) await ChatMessage.create({ content: html, whisper: gmIds(), speaker: { alias: "Edretnor Market" } });
  return html;
}

/** Roll everything a run needs: the Conservatory's variants, a fresh crawl map and the Day 1 market. Writes it all to a journal. */
export async function prepareRun() {
  if (!game.user.isGM) return;
  const players = await DialogV2.prompt({
    window: { title: "Edretnor Setup" },
    content: `<p>This rolls the Conservatory's variants, draws Round 1's launches, generates a new Edretnor for the crawl (replacing any current one) and stocks the festival market's shops for Day 1.</p>
      <label>Players (one Seed Vault each): <input type="number" name="n" value="4" min="1" max="5"></label>`,
    ok: { label: "Roll the run", callback: (event, button) => button.form.elements.n.valueAsNumber }, rejectClose: false
  });
  if (!players) return;
  const plants = await quiet("r3-seed-vault-plants", Math.min(5, players), { reset: true });
  const [fuses] = await quiet("r3-fuse-spots"), [sockets] = await quiet("r3-socket-mapping"), [valves] = await quiet("r3-valve-order");
  const [jar] = await quiet("r3-seed-jar"), [specimen] = await quiet("r3-omen-specimen"), [bloom] = await quiet("r3-bloom-condition");
  const describe = (key, name) => findTable(key)?.results.find(r => r.name === name)?.description ?? "";
  const crawl = await newCrawl();
  const king = Object.entries(crawl.tiles).find(([, t]) => t.cistern === "king")[0];
  const market = await marketMorning({ post: false });
  const r1 = await drawRun();
  const label = k => game.actors.find(a => a.flags?.[MODULE_ID]?.projectile === k)?.name.replace(" disc", "") ?? k;
  const html = `<h2>Round 1: the draws</h2><p>Slots 4 and 8 (combat): <strong>${r1.combat.map(label).join("</strong> and <strong>")}</strong>. Slots 5 and 7 (support): <strong>${r1.support.map(label).join("</strong> and <strong>")}</strong>. They're on the Launch Panel.</p>
    <h2>The Final: the Conservatory</h2><ul>
    ${plants.map((p, i) => `<li><strong>Seed Vault ${i + 1}:</strong> ${p}. ${describe("r3-seed-vault-plants", p)}</li>`).join("")}
    <li><strong>Fuses:</strong> ${describe("r3-fuse-spots", fuses)}</li>
    <li><strong>Sockets:</strong> ${sockets}: ${describe("r3-socket-mapping", sockets)}</li>
    <li><strong>Valves:</strong> ${describe("r3-valve-order", valves)}</li>
    <li><strong>Living seed:</strong> ${jar}.</li><li><strong>Specimen:</strong> ${specimen}.</li><li><strong>Bloom condition:</strong> ${bloom}.</li></ul>
    <h2>The crawl</h2><p>A new Edretnor: the king is in the cistern at <strong>${king}</strong>. Everything else is on the Crawl Panel (the <em>Edretnor: Crawl Panel</em> macro).</p>
    <h2>Day 1</h2>${market}<p>Run <em>Edretnor: Market Morning</em> each morning after (Days 2 and 3) to restock the shops.</p>`;
  await writeRunJournal(html);
  ui.notifications.info("Edretnor: the run is rolled. See the journal \"Edretnor: This Run\".");
}

async function writeRunJournal(html) {
  const name = "Edretnor: This Run";
  let entry = game.journal.find(j => j.flags?.[MODULE_ID]?.thisRun);
  const page = { name: `Rolled ${new Date().toLocaleString()}`, type: "text", text: { format: 1, content: html } };
  if (!entry) entry = await JournalEntry.create({ name, flags: { [MODULE_ID]: { thisRun: true } }, folder: game.folders.find(f => f.type === "JournalEntry" && f.name === "The Fall of Edretnor")?.id ?? null });
  await entry.createEmbeddedDocuments("JournalEntryPage", [page]);
  entry.sheet.render({ force: true });
}

// ---- the Conservatory's lights ----
const FACETS = ["dawn", "noon", "dusk", "night", "bloom"];
const conservatory = () => game.scenes.find(s => s.flags?.[MODULE_ID]?.conservatory);
/** Turn on the lights of a facet ("dawn", "noon", "dusk", "night", "bloom"), or "reset" to turn every facet light off. */
export async function lightFacet(facet) {
  const scene = conservatory(); if (!scene) return ui.notifications.warn("Edretnor: the Conservatory scene isn't in this world.");
  const updates = scene.lights.filter(l => l.flags?.[MODULE_ID]?.state).map(l => {
    const state = l.flags[MODULE_ID].state;
    return { _id: l.id, hidden: facet === "reset" ? true : (state === facet ? false : l.hidden) };
  });
  await scene.updateEmbeddedDocuments("AmbientLight", updates);
  if (facet === "dawn") ui.notifications.info("Dawn lit: the sun-lamps blaze and Locker A opens.");
  if (facet === "dusk") ui.notifications.info("Dusk lit: Locker B opens and the North gate unseals (open its door).");
}
export async function lightFacetDialog() {
  const buttons = [...FACETS, "reset"].map(f => ({ action: f, label: f === "reset" ? "Reset (all dark)" : f === "bloom" ? "Moon Lily bloom" : `${f[0].toUpperCase()}${f.slice(1)}`, callback: () => f }));
  const facet = await DialogV2.wait({ window: { title: "Conservatory: light a facet" }, content: "<p>Which facet just lit?</p>", buttons, rejectClose: false });
  if (facet) await lightFacet(facet);
}
