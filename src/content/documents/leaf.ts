import type { FolioWorld } from "../entities/types";
import type {
  FolioMetadata,
  ManuscriptBlock,
  SigilRole,
} from "../../generation/model";
import type { Rng } from "../../generation/rng";
import type { PassageProfile } from "../../generation/realization";
import { createRng } from "../../generation/rng";
import { mysteries, rivals } from "./mysteries";

// Keep the work, the small physical detail and its later use together.
const trades = [
  [
    "dyer",
    "a length of red wool",
    "wrung the last of the scarlet out into a basin",
    "The water went clear. The hands stayed red.",
  ],
  [
    "miller",
    "a scoop of fine meal",
    "drew a circle in the flour with one crooked finger",
    "For days a white fingerprint showed on each loaf in the village.",
  ],
  [
    "gardener",
    "a pouch of apricot stones",
    "planted six apricot stones around the place",
    "One tree for each direction, counting up and down.",
  ],
  [
    "glassblower",
    "a bead of blue glass",
    "breathed into the glowing end of a pipe",
    "A whole house stood upside down in the bubble.",
  ],
  [
    "beekeeper",
    "a twist of warm wax",
    "marked the threshold with a yellow cross",
    "The bees found the mark at once and began to build over it.",
  ],
  [
    "stonecutter",
    "a little limestone bird",
    "struck the wall with the wooden end of a chisel",
    "The sound came back from farther away than the wall was thick.",
  ],
  [
    "sailmaker",
    "a brass needle",
    "sewed a patch of new canvas over the place",
    "In a dead calm the patch filled with wind.",
  ],
  [
    "shepherd",
    "a curl of black fleece",
    "whistled the long descending call used in fog",
    "On the ridge a hundred small faces turned toward us.",
  ],
  [
    "cook",
    "a pinch of wild cumin",
    "scattered seed across the hot iron",
    "For an instant all the rooms smelled of the hills.",
  ],
  [
    "mapmaker",
    "a roll of softened hide",
    "put a dot of cinnabar where the shrine should stand",
    "The spot sank through the skin and stained the table.",
  ],
  [
    "cobbler",
    "a strip of oxhide",
    "took the measure of the smallest footprint",
    "It was the length of a thumb, with a deep cut across the heel.",
  ],
  [
    "goldsmith",
    "a leaf of beaten gold",
    "held a hammer motionless above the anvil",
    "The gold rose in little waves at the sound of breathing.",
  ],
] as const;

export function leaf(
  meta: FolioMetadata,
  world: FolioWorld,
  profile: PassageProfile,
  rng: Rng,
) {
  const subject = createRng(meta.seed + ":mystery");
  const source = subject.pick(mysteries);
  const variant = rivals[source.vessel];
  const invert = createRng(meta.seed + ":witness").chance(0.5);
  const mystery = invert ? { ...source, ...variant } : source;
  const rival = invert ? source : variant;
  const [trade, gift, act, effect] = subject.pick(trades);
  const hour = subject.pick([
    "the hour of moths",
    "the first blue of morning",
    "the turning of the watch",
    "the rising of the dog star",
    "the end of the fast",
    "the last light of winter",
    "the hour when the ovens are opened",
    "the slack of the tide",
  ]);
  const season = subject.pick([
    "the almond blossom",
    "the rains",
    "the long fever",
    "the barley harvest",
    "the flight of the cranes",
    "the lambing",
    "the red winds",
    "the great thaw",
  ]);
  const site = subject.pick([
    "the stairs of the bathhouse",
    "the old ferry landing",
    "the south arcade",
    "the house of mourning",
    "the upper sheepfold",
    "the dyers’ bridge",
    "the long granary",
    "the garden of the blind",
    "the court of the blue tiles",
    "the salt gate",
  ]);
  const blocks: ManuscriptBlock[] = [];
  // Headings are optional. Editing one must never change the story it names.
  const heading = createRng(meta.seed + ":heading:" + meta.family);
  const id = () => "leaf-" + (blocks.length + 1);
  const p = (text: string) =>
    blocks.push({ type: "paragraph", id: id(), text, dropcap: !blocks.length });
  const rubric = (text: string, sigilRole: SigilRole = "source") =>
    blocks.push({ type: "rubric", id: id(), text, sigilRole });
  const quote = (speaker: string, text: string) =>
    blocks.push({ type: "quotation", id: id(), speaker, text });
  const verse = (lines: string[], refrain?: string) =>
    blocks.push({ type: "verse", id: id(), lines, refrain });
  const list = (items: string[], sigilRole: SigilRole, ordered = true) =>
    blocks.push({
      type: "list",
      id: id(),
      ordered,
      items: items.map((text, index) => ({
        id: id() + "-" + index,
        text,
        sigilRole,
      })),
    });
  const gap = () =>
    blocks.push({
      type: "lacuna",
      id: id(),
      reason: "edge lost to damp",
      estimatedLines: rng.int(1, 5),
      sigilRole: "lacuna",
    });
  const genealogy = (names: string[]) =>
    blocks.push({
      type: "genealogy",
      id: id(),
      people: names.map((name, i) => ({
        name,
        uncertain: i === 1 && rng.chance(0.45),
      })),
    });
  const named = world.scribes.map((s) => s.givenName);
  return {
    ...mystery,
    rival,
    meta,
    world,
    blocks,
    heading: heading.pick,
    p,
    rubric,
    quote,
    verse,
    list,
    gap,
    genealogy,
    short: profile.name === "fragment" || profile.name === "brief",
    long: profile.name === "extended" || profile.name === "dense",
    dense: profile.name === "dense",
    pick: rng.pick,
    chance: rng.chance,
    trade,
    gift,
    act,
    effect,
    site,
    hour,
    season,
    named,
    place: world.primaryPlace.root,
    far: world.nearbyPlaces[1].root,
    ruler: world.ruler.givenName,
    self: world.narrator.givenName,
    other: named[1],
    signLine: mystery.sign[0].toUpperCase() + mystery.sign.slice(1) + ".",
  };
}
export type Leaf = ReturnType<typeof leaf>;
export type Writer = (leaf: Leaf) => string;
