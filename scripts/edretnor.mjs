/**
 * Flow State: The Fall of Edretnor. The module's runtime code.
 * - The first time a GM opens a world with the module enabled, it offers to import the Adventure (once; the GM can decline).
 * - When the Edretnor Adventure is imported, the world gets the arc's settings (Shards with a 100 starting purse,
 *   Common Grade 3 starting gear, shop prices by the Market formula).
 * - game.modules.get("flowstate-edretnor").api exposes these steps, plus the run tools the macros call: prepareRun (the Setup
 *   macro), marketMorning (stocks the festival market's shops), the Crawl Panel (crawl-panel.mjs, rules in crawl-rules.mjs) and the Conservatory's facet lights.
 */
import { registerCrawlSettings, CrawlPanel, newCrawl, getCrawl } from "./crawl-panel.mjs";
import { prepareRun, marketMorning, placeShopTokens, lightFacet, lightFacetDialog } from "./setup.mjs";
import { registerFestivalSettings, registerFestivalHooks, FestivalPanel, finishTrial, STATIONS } from "./festival.mjs";
import { registerRound2Settings, registerRound2Hooks, Round2Panel } from "./round2.mjs";
import { registerRound1Settings, registerRound1Hooks, Round1Panel, launch, clearLaunch, landShots, revealWisp, drawRun, breakerVolley, clearSmoke, stripWard } from "./round1.mjs";

export const MODULE_ID = "flowstate-edretnor";
const ADVENTURE_FLAG = "edretnor";
const PACK_ID = `${MODULE_ID}.edretnor`;

/** The arc's world settings: a level-0 start. */
export const WORLD_SETTINGS = {
  currencies: [{ id: "c0", name: "Shards", img: "icons/commodities/gems/gem-shattered-violet.webp", mergeInto: "", mergeAmount: 0, start: 100 }],
  startingStatPoints: 45,
  startingGrade: 3,
  startingMaxRarity: "common"
};

/** Apply the arc's world settings (GM only). */
export async function applyWorldSettings({ notify = true } = {}) {
  if (!game.user.isGM) return false;
  for (const [key, value] of Object.entries(WORLD_SETTINGS)) {
    try { await game.settings.set("flowstate", key, value); }
    catch (err) { console.warn(`${MODULE_ID} | could not set flowstate.${key}`, err); }
  }
  // Shop prices by the Market formula (system 0.107+), keeping any other pricing the GM has changed.
  try {
    const pricing = game.settings.get("flowstate", "shopPricing");
    if (pricing?.mode !== "market") await game.settings.set("flowstate", "shopPricing", { ...pricing, mode: "market" });
  } catch (err) { console.warn(`${MODULE_ID} | could not set the Market formula (needs Flow State 0.107+)`, err); }
  if (notify) ui.notifications.info("The Fall of Edretnor: world set to Shards (100 starting purse), Common Grade 3 starting gear and Market-formula shop prices.");
  return true;
}

/** Open the Adventure's import window (the GM picks what to import, then clicks Import). */
export async function openImporter() {
  const pack = game.packs.get(PACK_ID);
  if (!pack) { ui.notifications.error("The Fall of Edretnor: the Adventure compendium is missing."); return null; }
  const index = await pack.getIndex();
  const entry = index.contents[0];
  if (!entry) { ui.notifications.error("The Fall of Edretnor: the Adventure compendium is empty."); return null; }
  const adventure = await pack.getDocument(entry._id);
  adventure.sheet.render({ force: true });
  return adventure;
}

Hooks.once("init", () => {
  // "" = never asked, "imported", or "declined".
  game.settings.register(MODULE_ID, "importState", { scope: "world", config: false, type: String, default: "" });
  registerCrawlSettings();
  registerFestivalSettings();
  registerFestivalHooks();
  registerRound1Settings();
  registerRound1Hooks();
  registerRound2Settings();
  registerRound2Hooks();
  const mod = game.modules.get(MODULE_ID);
  if (mod) mod.api = { applyWorldSettings, openImporter, WORLD_SETTINGS, prepareRun, marketMorning, placeShopTokens, lightFacet, lightFacetDialog,
    openFestivalPanel: () => FestivalPanel.open(), finishTrial, festivalStations: STATIONS,
    openCrawlPanel: () => CrawlPanel.open(), newCrawl, getCrawl,
    openRound1Panel: () => Round1Panel.open(), openRound2Panel: () => Round2Panel.open(), launch, clearLaunch, landShots, revealWisp, drawRun, breakerVolley, clearSmoke, stripWard };
});

// First time a GM opens the world: offer the import. Every time: make sure the shop tokens are on the market scene.
Hooks.once("ready", async () => {
  if (!game.user.isActiveGM) return;
  await placeShopTokens().catch(err => console.warn(`${MODULE_ID} | shop tokens`, err));
  if (game.settings.get(MODULE_ID, "importState")) return;
  const { DialogV2 } = foundry.applications.api;
  const yes = await DialogV2.confirm({
    window: { title: "The Fall of Edretnor" },
    content: "<p>Import <strong>The Fall of Edretnor</strong> into this world now?</p><p>You can always import it later from the Compendium Packs tab.</p>",
    rejectClose: false
  });
  if (yes) await openImporter();
  else await game.settings.set(MODULE_ID, "importState", "declined");
});

// Runs after the Adventure's documents are created.
Hooks.on("importAdventure", async (adventure /* , formData, created, updated */) => {
  if (adventure?.flags?.[MODULE_ID]?.adventure !== ADVENTURE_FLAG) return;
  if (!game.user.isGM) return;
  await game.settings.set(MODULE_ID, "importState", "imported");
  await applyWorldSettings();
  await placeShopTokens();
});
