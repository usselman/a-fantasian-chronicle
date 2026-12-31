import type { FolioMetadata, HandIdentity } from "./model";
import { createRng } from "./rng";

const handwritten = [
  "Chronicle Hand Achilles",
  "Chronicle Hand Deigratt",
  "Chronicle Hand Fondamento",
] as const;

export function createHands(seed: string, meta: FolioMetadata): HandIdentity[] {
  const rng = createRng(`${seed}:hands`);
  const later = rng.pick(handwritten);
  const dissent = rng.pick(handwritten.filter((font) => font !== later));
  const editor = rng.pick(handwritten.filter((font) => font !== dissent));
  return [
    {
      id: "hand-original",
      role: "original-scribe",
      attribution: meta.scribe,
      chronologicalLayer: meta.era,
      fontFamily: "Chronicle Printed",
      inkColor: "#342416",
      rotationDeg: 0,
      authority: "high",
      confidence: "firm",
      maySign: true,
    },
    {
      id: "hand-later",
      role: "later-corrector",
      attribution: `${meta.tradition} corrector`,
      chronologicalLayer: "third receiving hand",
      fontFamily: later,
      inkColor: "#3f2c63",
      rotationDeg: rng.int(-2, 2),
      authority: "medium",
      confidence: "probable",
      maySign: true,
    },
    {
      id: "hand-dissent",
      role: "dissenting-reader",
      attribution: `${meta.region} reader`,
      chronologicalLayer: "margin after binding",
      fontFamily: dissent,
      inkColor: "#356846",
      rotationDeg: rng.int(-3, 3),
      authority: "contested",
      confidence: "uncertain",
      maySign: false,
    },
    {
      id: "hand-editor",
      role: "institutional-editor",
      attribution: "Purple Archive examiner",
      chronologicalLayer: "archive review",
      fontFamily: editor,
      inkColor: "#9d2f27",
      rotationDeg: rng.int(-1, 1),
      authority: "high",
      confidence: "firm",
      maySign: true,
    },
  ];
}
