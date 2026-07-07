import { families } from "../src/content/canon/world";
import { generateFolio } from "../src/generation/generate";
import type { DocumentFamily, ManuscriptBlock } from "../src/generation/model";
import { validateSeeds } from "../src/generation/validate";

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2)
  args.set(process.argv[i], process.argv[i + 1]);
const seed = args.get("--seed") ?? "sample-1";
const count = Number(args.get("--count") ?? "1");
const family = args.get("--family") as DocumentFamily | undefined;
const json = args.get("--format") === "json";
const showWorld = args.has("--show-world");
const showLanguage = args.has("--show-language");
const showPlan = args.has("--show-plan");
const showScene = args.has("--show-scene");
const showMetrics = args.has("--show-metrics");

function printBlock(block: ManuscriptBlock): void {
  if (block.type === "paragraph")
    console.log(
      [
        block.text,
        ...(block.additions ?? []).map((a) => `{${a.sigilRole}} ${a.text}`),
      ].join(" "),
    );
  if (block.type === "rubric")
    console.log(`{${block.sigilRole ?? "source"}} ${block.text}`);
  if (block.type === "quotation")
    console.log(`${block.speaker}: ${block.text}`);
  if (block.type === "verse") console.log(block.lines.join("\n"));
  if (block.type === "list")
    console.log(
      block.items
        .map((item, n) => `${n + 1}. {${item.sigilRole}} ${item.text}`)
        .join("\n"),
    );
  if (block.type === "genealogy")
    console.log(
      block.people
        .map((person) => (person.uncertain ? `${person.name}?` : person.name))
        .join(" -> "),
    );
  if (block.type === "lacuna")
    console.log(`{lacuna} ${block.estimatedLines} lines: ${block.reason}`);
  if (block.type === "illustration")
    console.log(`{${block.family}} ${block.caption}`);
  if (block.type === "colophon")
    console.log(`{colophon} ${block.text} -- ${block.signature}`);
}

for (let i = 0; i < count; i += 1) {
  const selected =
    family && families.includes(family)
      ? family
      : families[i % families.length];
  const folio = generateFolio(`${seed}-${i}`, selected);
  if (json) {
    console.log(JSON.stringify(folio, null, 2));
  } else {
    console.log(`\n${folio.metadata.title} (${folio.metadata.seed})`);
    if (showPlan) console.log(`Plan: ${folio.trace.join(" | ")}`);
    if (showLanguage) {
      console.log(
        `Language: ${JSON.stringify({
          id: folio.world.phonology.id,
          vowels: folio.world.phonology.vowels,
          suffixes: folio.world.phonology.suffixes,
          ritualTerms: folio.world.ritualTerms,
        })}`,
      );
    }
    if (showWorld) {
      console.log(
        `World: ${JSON.stringify(
          {
            primaryPlace: folio.world.primaryPlace,
            narrator: folio.world.narrator,
            ruler: folio.world.ruler,
            institutions: folio.world.institutions,
            manuscripts: folio.world.manuscripts,
            dispute: folio.world.activeDispute,
          },
          null,
          2,
        )}`,
      );
    }
    if (showScene) {
      console.log(
        `Scene: ${JSON.stringify(
          {
            premise: folio.scene.premise,
            participants: folio.scene.participants.map((participant) => ({
              id: participant.id,
              name: participant.name,
              role: participant.role,
              tags: participant.profile.tags,
            })),
            events: folio.scene.events,
            causalChain: folio.scene.causalChain,
            motifs: folio.scene.motifs,
            contradictions: folio.scene.contradictions,
            rejectedCandidates: folio.scene.rejectedCandidates,
          },
          null,
          2,
        )}`,
      );
    }
    for (const block of folio.blocks) printBlock(block);
    if (folio.annotations.length > 0) {
      console.log("Annotations:");
      for (const note of folio.annotations)
        console.log(`{${note.sigilRole}} ${note.text}`);
    }
  }
}

if (showMetrics) {
  const result = validateSeeds(Math.max(120, count));
  console.log(`Metrics: ${JSON.stringify(result.metrics, null, 2)}`);
}
