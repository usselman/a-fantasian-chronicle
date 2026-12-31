import type { FolioWorld } from "../entities/types";
import type {
  AnnotationEntry,
  DocumentFamily,
  FolioMetadata,
} from "../../generation/model";
import type { PassageProfile } from "../../generation/realization";
import { createRng, type Rng } from "../../generation/rng";
import { leaf, type Leaf, type Writer } from "./leaf";
import { dream, epistle } from "./voices";
import { hymn, lament } from "./songs";
import { hagiography, myth, parable } from "./tales";
import { commentary, prophecy, saying } from "./readings";
import { bestiary, calendar, chronicle, genealogy, law } from "./records";

const writers: Record<DocumentFamily, Writer> = {
  chronicle,
  "transmitted-saying": saying,
  hymn,
  lament,
  myth,
  prophecy,
  law,
  hagiography,
  commentary,
  epistle,
  parable,
  genealogy,
  bestiary,
  dream,
  calendar,
};

function annotate(l: Leaf, rng: Rng) {
  const notes: AnnotationEntry[] = [];
  const passages = l.blocks.flatMap((block) =>
    block.type === "paragraph" || block.type === "verse" ? [block] : [],
  );
  const words = (block: (typeof passages)[number]) =>
    block.type === "verse" ? block.lines.join(" ") : block.text;
  const focus =
    passages.find((b) => words(b).toLowerCase().includes(l.sign.toLowerCase())) ??
    passages.find((b) => words(b).includes(l.vessel)) ??
    passages[0];
  const note = (block: typeof focus, text: string, dissent = false) => {
    const id = "reading-" + (notes.length + 1);
    const sigilRole = dissent ? "dissent" : "alternate-witness";
    const anchorId = id + "-anchor";
    block.anchors = [
      { id: anchorId, blockId: block.id, label: sigilRole, sigilRole },
    ];
    notes.push({
      id,
      targetBlockId: block.id,
      anchorId,
      sigilRole,
      text,
      placement: "footnote",
      kind: dissent ? "dissent" : "witness-note",
      canonicalStatus: "noncanonical",
      textualLayer: dissent ? "dissent" : "witness",
      handId: dissent ? "hand-dissent" : "hand-later",
      accessibleDescription: dissent ? "Dissenting reader" : "Witness note",
    });
  };
  note(
    focus,
    rng.pick([
      l.gloss,
      `${l.other} writes in the fold, “${l.gloss}”`,
      `In ${l.far} they say instead that ${l.rival.sign}.`,
      `Elsewhere the account ends differently. “${l.rival.trace}”`,
      `So the singers of ${l.place}. At ${l.site} we learned that ${l.rival.sign}.`,
    ]),
  );
  if (l.long) {
    const second = passages.find(
      (b) => b !== focus && words(b).includes(l.place),
    );
    if (second)
      note(
        second,
        rng.pick([
          `For ${l.place} read ${l.far}. I walked the road myself.`,
          `Our oldest copy leaves a hole where ${l.place} stands.`,
          `The name ${l.place} is in my brother’s hand. He never went there.`,
        ]),
        true,
      );
  }
  if (
    l.meta.family === "myth" &&
    focus.type === "paragraph" &&
    rng.chance(0.4)
  ) {
    const text = l.answer;
    focus.additions = [
      {
        id: "response",
        annotationId: "received",
        sigilRole: "canonical-interpolation",
        text,
      },
    ];
    notes.push({
      id: "received",
      targetBlockId: focus.id,
      sigilRole: "canonical-interpolation",
      text,
      textualLayer: "recognized-later",
      canonicalStatus: "accepted-interpolation",
      handId: "hand-later",
      kind: "canonical-addition",
      placement: "inline",
      accessibleDescription: "Response admitted by the later hand",
    });
  }
  return notes.sort(
    (a, b) =>
      l.blocks.findIndex((x) => x.id === a.targetBlockId) -
      l.blocks.findIndex((x) => x.id === b.targetBlockId),
  );
}

export function writeDocument(
  meta: FolioMetadata,
  world: FolioWorld,
  profile: PassageProfile,
  rng: Rng,
) {
  const l = leaf(meta, world, profile, rng);
  const variant = writers[meta.family](l);
  const annotations = annotate(
    l,
    createRng(meta.seed + ":readers:" + meta.family),
  );
  return {
    variant,
    blocks: l.blocks,
    annotations,
    mystery: l.name,
    vessel: l.vessel,
  };
}
