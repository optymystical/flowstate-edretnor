// Festival tables (project doc festival-layer): the market's daily rolls and the Round 1 Scout twists. The market tables are also the
// shops' stock: each result names its catalog item in flags.flowstate.shop (system docs/SCHEMA.md "Roll table results"), directly or
// through an inner table under "The Market: stock".
import { table, tableLink, actorLink } from "../common.mjs";
import { F } from "../folders.mjs";
import { item } from "./items.mjs";
import { catalog } from "../actors/catalog.mjs";

const market = F.tablesMarket._id, festival = F.tablesFestival._id, stockFolder = F.tablesMarketStock._id;
const NO_REPEATS = "Draws without replacement, so repeats can't come up: reset the table (its sheet's reset button) before the next draw.";
const WEAPONS = ["bladed", "balanced", "swift", "striker", "defender", "weighted", "reach", "circular", "curved", "thrasher", "rapid", "assault", "blast", "longshot"];

/** A result that stocks one catalog item (at a Grade, for what has one). */
const stock = (key, grade = 5) => {
  const c = catalog(key, grade ?? undefined);
  return { name: c?.name ?? key, ...(c?.img ? { img: c.img } : {}), flags: { flowstate: { shop: { key, ...(grade ? { grade } : {}) } } } };
};
const weapons = (weights, material) => weights.flatMap(w => WEAPONS.map(t => stock(`weapon.${t}.${w}.${material}`)));
let sort = 0;
/** An inner table of stock that one of the rack's results rolls on. */
const inner = (key, name, results) => table(key, `Stock: ${name}`, results, { folder: stockFolder, sort: (sort += 100),
  description: "<p>Rolled by the Uncommon rack's result of the same name. Everything is Grade 5.</p>" });
const STOCK = [
  inner("stock-steel-weapon", "Steel weapon", weapons(["light", "heavy"], "steel")),
  inner("stock-bronze-weapon", "Bronze weapon", weapons(["light", "heavy"], "bronze")),
  inner("stock-silver-weapon", "Silver light weapon", weapons(["light"], "silver")),
  inner("stock-coldiron-weapon", "Cold Iron heavy weapon", weapons(["heavy"], "coldIron")),
  inner("stock-hide-armor", "Chitin or Hard Leather armor", ["light", "medium"].flatMap(w => ["chitin", "hardLeather"].map(m => stock(`armor.${w}.${m}`)))),
  inner("stock-silver-armor", "Silver armor", ["light", "medium"].map(w => stock(`armor.${w}.silver`))),
  inner("stock-heavy-armor", "Steel or Bronze Heavy armor", ["steel", "bronze"].map(m => stock(`armor.heavy.${m}`))),
  inner("stock-uncommon-icon", "Uncommon Icon", ["prism", "vigil", "bane", "grudge"].map(f => stock(`icon.${f}`))),
  inner("stock-breaker-weapon", "Amberite or Quartz weapon", [...weapons(["light"], "amberite"), ...weapons(["heavy"], "quartz")])
];
const gem = key => ({ ...item(key), flags: { flowstate: { shop: { key } } } });

export const FESTIVAL = [
  ...STOCK,
  table("market-uncommon-rack", "Market: the Uncommon rack", [
    { name: "Steel weapon", text: "Light or heavy, any type. Grade 5. 480 / 720 shards.", table: "stock-steel-weapon" },
    { name: "Bronze weapon", text: "Light or heavy, any type. Grade 5. 480 / 720 shards.", table: "stock-bronze-weapon" },
    { name: "Silver Coating light weapon", text: "Grade 5. 480 shards.", table: "stock-silver-weapon" },
    { name: "Cold Iron heavy weapon", text: "A Heavy Defender shield counts. Grade 5. 720 shards.", table: "stock-coldiron-weapon" },
    { name: "Chitin or Hard Leather armor", text: "Light or Medium. Grade 5. 480 / 960 shards.", table: "stock-hide-armor" },
    { name: "Silver armor", text: "Light or Medium. Grade 5. 480 / 960 shards.", table: "stock-silver-armor" },
    { name: "Steel or Bronze Heavy armor", text: "Grade 5. 1,440 shards.", table: "stock-heavy-armor" },
    { name: "Cold Iron Heavy armor", text: "Grade 5. 1,440 shards.", flags: { flowstate: { shop: { key: "armor.heavy.coldIron", grade: 5 } } } },
    { name: "Uncommon Icon", text: "Prism or Vigil (Dream), Bane or Grudge (Nightmare). Grade 5. 480 shards.", table: "stock-uncommon-icon" },
    { name: "Uncommon affix", text: "400 shards.", weight: 2, table: "gem-uncommon" },
    { name: "Amberite or Quartz weapon", text: "Amberite light weapon or Quartz heavy weapon, for breaking magic. Grade 5. 480 / 720 shards.", table: "stock-breaker-weapon" }
  ], { folder: market, sort: 100, replacement: false,
    description: `<p>The smith's rack: each morning, 4 draws, no repeats. Everything on it is Grade 5. The Setup and Market Morning macros draw it and put the pieces on ${actorLink("shop-smith", "The Smith")}'s shelves; drawing it by hand, roll the inner table for the exact piece. ${NO_REPEATS}</p>` }),

  table("gem-common", "Common affix gem", [
    gem("affix.quartz"), gem("affix.agate"), gem("affix.jasper"), gem("affix.obsidian"), gem("affix.hematite")
  ], { folder: market, sort: 200,
    description: "<p>The jeweler stocks [[1d3]] Common affixes each day, 200 shards each (the Setup and Market Morning macros put them on the Jeweler's shelves). Also used by the crawl's Jeweler's case.</p>" }),

  table("gem-uncommon", "Uncommon affix gem", [
    ...["garnet", "topaz", "moonstone", "tourmaline", "zircon"].map(g => stock(`affix.${g}`, null))
  ], { folder: market, sort: 300, description: "<p>400 shards at the market. Used by the Uncommon rack, the Jeweler's case and the Rare table.</p>" }),

  table("round1-twists", "Round 1: projectile twists", [
    { name: "Hailshot", text: "\"One launch is a fistful of pebbles fired together. Every last one has to break.\" (Area attacks shine.)" },
    { name: "Ironheart", text: "\"They open with a slow iron ball that takes a real beating. Bring your heaviest hitter.\"" },
    { name: "Skyglass", text: "\"A glass bead no bigger than a thumbnail. Hard to hit at all, and nothing lands a lucky blow on it.\" (Advantage and rerolls shine.)" },
    { name: "Snapshot", text: "\"One goes up mid-round, when nobody's ready. Only quick reactions catch it.\"" },
    { name: "Geode", text: "\"A steel shell around a stone core, and only the core counts. Punch through, don't smash.\"" },
    { name: "A combat draw", text: "Tell them one of this run's two combat draws (the Launch Panel shows them): the Wardwing (\"it's alive and dodges the first hit\"), the Veiled Wisp (\"hidden by an illusion; you'll hear it hum\"), the Splitter (\"hit it and it becomes three\") or the Gale Kite (\"faster than anything else on the field\")." },
    { name: "A support draw", text: "Tell them one of this run's two support draws: Twin Flight (\"two discs; break both in the same breath\"), the Festival Lantern (\"one you protect instead of break\"), the Smoke Gourd (\"it flies in its own smoke\") or the Mirror Plate (\"its ward has to come off first\")." }
  ], { folder: festival, sort: 200, replacement: false,
    description: `<p>Scout results before Round 1: the first success draws one twist, the second draws two more, the third reveals the Heartstone (its rune reads with a Spot, DC 10). The Heartstone isn't on the table. ${NO_REPEATS}</p>` })
];
