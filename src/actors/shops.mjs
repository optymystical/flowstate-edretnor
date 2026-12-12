// The festival market's shops (project doc festival-layer, "The festival market"): system Shop actors (system 0.107+, docs/SCHEMA.md
// "pile and shop"). Prices come from the world's Shop prices setting, which the import switches to the Market formula; markup 100 is no
// festival markup. Standing stock ships here (the fletcher's ammunition, the Watch's surplus); the daily stock (the Uncommon rack at the
// smith, the jeweler's gems, the apothecary's potions) is put on the shelves by the Setup and Market Morning macros (scripts/setup.mjs).
import { MODULE_ID, stableId, token, tableUuid } from "../common.mjs";
import { F } from "../folders.mjs";
import { catalog } from "./catalog.mjs";

const folder = F.actorsMarket._id;
const KINDS = ["weapon", "armor", "foci", "shroud", "icon"];

/** A stock row by catalog key: the item's identity, plus the shop's row flag (`flags.flowstate.shop`). */
function row(shopKey, i, key, { grade = 1, quantity = 1, infinite = false, buyable = null } = {}) {
  const base = catalog(key, grade);
  const type = key.startsWith("weapon.") ? "weapon" : key.startsWith("armor.") ? "armor" : key.split(".")[0] === "affix" ? "affix" : "gear";
  const system = { ...(base?.system ?? { base: key, overrides: [] }), description: base?.system?.description ?? "" };
  if (type === "weapon" || type === "armor") system.grade = grade;
  if (type === "gear") system.quantity = quantity;
  const shop = { ...(type === "gear" ? {} : { count: quantity }), ...(infinite ? { infinite: true } : {}) };
  return { _id: stableId(`item:shop-${shopKey}:${i}`), name: base?.name ?? key, type: base?.type ?? type, img: base?.img ?? null, system,
    effects: [], folder: null, sort: (i + 1) * 100, ownership: { default: 0 },
    flags: { flowstate: { shop, ...(typeof buyable === "boolean" ? { buyable } : {}) } } };
}

function shop({ key, name, img, sort, description, open = true, buys = true, sellRate = 50, orders = {}, regrade = {}, repair = {}, table = null, tableRolls = 8, stock = [] }) {
  const src = token(`shop_${img}`);
  return {
    _id: stableId(`actor:shop-${key}`), name, type: "shop", img: src, folder, sort,
    ownership: { default: 2 },                    // Observer: players can open it and trade
    effects: [], flags: { [MODULE_ID]: { shop: key } },
    system: { description, open, markup: 100, buys, sellRate, random: {}, regrade, repair, orders, table: table ? tableUuid(table) : "", tableRolls },
    items: stock.map(([k, o], i) => row(key, i, k, o)),
    prototypeToken: { name, actorLink: true, disposition: 0, displayName: 50,   // name always shown
      displayBars: 0, width: 1, height: 1,
      texture: { src, scaleX: 1, scaleY: 1 }, sight: { enabled: false }, lockRotation: true, flags: {} }
  };
}

export const SHOPS = [
  shop({ key: "market", name: "The Festival Market", img: "market", sort: 100,
    description: "<p>Every merchant in the region has a stall in the square. Anything Common, at any Grade up to 20, is in stock: order it here (weapons, armor, Common Icon Forms, every Foci and Shroud). The fletcher sells ammunition by the 20.</p><p>No festival markup. Barter's Haggle applies as normal.</p>",
    orders: { types: KINDS, rarities: ["common"], maxGrade: 20 },
    stock: ["rapid", "assault", "blast", "longshot"].map(a => [`ammo.${a}`, { quantity: 20, infinite: true }]) }),
  shop({ key: "smith", name: "The Smith", img: "smith", sort: 200,
    description: "<p>The square's forge. The <strong>Uncommon rack</strong> changes every morning (four Grade 5 pieces). The smith regrades Common and Uncommon gear up to Grade 20 (ready by the next morning) and repairs it.</p>",
    regrade: { types: KINDS, rarities: ["common", "uncommon"], surcharge: 0, maxGrade: 20 },
    repair: { types: ["weapon", "armor", "foci", "shroud"], rarities: ["common", "uncommon"], rate: 25 },
    table: "market-uncommon-rack", tableRolls: 4 }),
  shop({ key: "jeweler", name: "The Jeweler", img: "jeweler", sort: 300,
    description: "<p>Common affix gems, one to three a day (200 each). Uncommon affixes turn up on the smith's Uncommon rack.</p>",
    table: "gem-common", tableRolls: 2 }),
  shop({ key: "apothecary", name: "The Apothecary", img: "apothecary", sort: 400,
    description: "<p>Lesser potions (1d4 of each a day) and regular potions (1d2 of each). Greater potions are made by commission: pay today, collect tomorrow morning (the GM hands them over). One potion per rest, Health and Energy together.</p>" }),
  shop({ key: "watch", name: "The Watch Quartermaster", img: "watch", sort: 500, open: false, buys: false,
    description: "<p>Watch surplus, not for sale to just anyone. Open the shop once the party has the third Round 3 Scout result and a Persuade (Moderate 10) lands. It answers Blackwell.</p>",
    stock: [["weapon.defender.heavy.coldIron", { grade: 5 }], ["armor.light.silver", { grade: 5 }]] })
];
