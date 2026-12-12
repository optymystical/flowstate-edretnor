// The festival's Breaking Post (scripts/festival.mjs, the damage activity): an object with a fixed dodge of 6 and plenty of health. The
// Festival panel places a copy for each trial and removes it after, counting the damage it took in the character's one round.
import { npc, bio } from "./npc.mjs";
import { F } from "../folders.mjs";

const post = npc({ key: "festival-post", name: "The Breaking Post", img: "festival_post", folder: F.actorsMarket._id, sort: 900, size: 3, sp: 0,
  stats: { con: 100 }, sapience: 0, disposition: 0, trees: {},
  bio: bio("The festival's damage activity: an iron-banded post on a stone footing.", {
    "How it works": "An object (no Pain Threshold, never Unconscious or Prone, not living) with a fixed dodge of 6: an attack hits on 6 or more and crits on 12 or more. The Festival panel places it for a trial and counts the damage it takes in one round."
  }) });
post.flags.flowstate.fixedDodge = { on: true, value: 6 };
post.flags.flowstate.object = true;
Object.assign(post.prototypeToken, { displayBars: 0, displayName: 50 });

export const FESTIVAL_ACTORS = [post];
