import { families } from "../content/canon/world";
import { sigilRoles } from "./sigils";
import { generateFolio } from "./generate";
import type { GeneratedFolio, ManuscriptBlock } from "./model";

export interface ValidationResult {
  checked: number;
  failures: string[];
}

const bannedVisible = [
  "Later hand:",
  "Judgment:",
  "Green hand:",
  "Dubious:",
  "Habitat:",
  "Use:",
  "Sign:",
  "Reliability:",
  "copied by",
];

function blockText(block: ManuscriptBlock): string {
  switch (block.type) {
    case "paragraph":
      return [
        block.text,
        ...(block.additions ?? []).map((addition) => addition.text),
      ].join(" ");
    case "rubric":
      return block.text;
    case "quotation":
      return `${block.speaker} ${block.text}`;
    case "verse":
      return [block.lines.join(" "), block.refrain ?? ""].join(" ");
    case "list":
      return block.items.map((item) => item.text).join(" ");
    case "genealogy":
      return block.people.map((person) => person.name).join(" ");
    case "lacuna":
      return block.reason;
    case "illustration":
      return block.caption;
    case "colophon":
      return `${block.text} ${block.signature}`;
    default: {
      const neverBlock: never = block;
      return JSON.stringify(neverBlock);
    }
  }
}

function anchors(folio: GeneratedFolio): Set<string> {
  const out = new Set<string>();
  for (const block of folio.blocks) {
    if ("anchors" in block)
      for (const anchor of block.anchors ?? []) out.add(anchor.id);
  }
  return out;
}

export function validateSeeds(count: number): ValidationResult {
  const failures: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const folio = generateFolio(
      `validation-${i}`,
      families[i % families.length],
    );
    const text = folio.blocks.map(blockText).join(" ");
    if (folio.blocks.length === 0 || text.trim().length === 0)
      failures.push(`${i}: empty folio`);
    if (/[#{}]|undefined|null|\[object Object\]/.test(text))
      failures.push(`${i}: unresolved or unsafe token`);
    for (const prefix of bannedVisible)
      if (text.includes(prefix)) failures.push(`${i}: modern prefix ${prefix}`);
    const blockIds = new Set(folio.blocks.map((b) => b.id));
    if (blockIds.size !== folio.blocks.length)
      failures.push(`${i}: duplicate block ids`);
    const annotationIds = new Set(folio.annotations.map((a) => a.id));
    if (annotationIds.size !== folio.annotations.length)
      failures.push(`${i}: duplicate annotation ids`);
    const handIds = new Set(folio.hands.map((hand) => hand.id));
    const anchorIds = anchors(folio);
    for (const annotation of folio.annotations) {
      if (!handIds.has(annotation.handId))
        failures.push(`${i}: invalid hand ${annotation.handId}`);
      if (!sigilRoles.includes(annotation.sigilRole))
        failures.push(`${i}: invalid sigil ${annotation.sigilRole}`);
      if (
        annotation.placement === "footnote" &&
        (!annotation.anchorId || !anchorIds.has(annotation.anchorId))
      )
        failures.push(`${i}: orphan footnote ${annotation.id}`);
      if (
        annotation.placement === "inline" &&
        annotation.canonicalStatus !== "accepted-interpolation"
      )
        failures.push(`${i}: inline noncanonical annotation ${annotation.id}`);
      if (annotation.text.trim().length === 0)
        failures.push(`${i}: empty annotation ${annotation.id}`);
    }
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    if (wordCount < 100 || wordCount > 1050)
      failures.push(`${i}: word count ${wordCount}`);
    if (
      !folio.pageArt.backgroundSeed ||
      !folio.pageArt.borderSeed ||
      !folio.pageArt.cornerSeed
    )
      failures.push(`${i}: missing art layers`);
    if (folio.pageArt.palette.length < 4)
      failures.push(`${i}: invalid palette`);
    if (Object.keys(folio.sigils).length !== sigilRoles.length)
      failures.push(`${i}: missing sigils`);
    const paragraphs = folio.blocks
      .filter((block) => block.type === "paragraph")
      .map((block) => block.text);
    if (new Set(paragraphs).size !== paragraphs.length)
      failures.push(`${i}: repeated exact paragraph`);
  }
  return { checked: count, failures };
}
