import { writers } from "../content/documents/families";
import { createContext } from "./context";
import { createFolioScene } from "../content/scenes/createScene";
import type {
  DocumentFamily,
  GenerationDiagnostics,
  GeneratedFolio,
  IllustrationBlock,
  OrnamentSpec,
  ScribalAnomaly,
} from "./model";
import { createHands } from "./hands";
import { createChaosProfile, createPageArt } from "./pageArt";
import { createRng } from "./rng";
import { createSigilLexicon } from "./sigils";

function ornament(
  seed: string,
  family: OrnamentSpec["family"],
  sigils: GeneratedFolio["sigils"],
): OrnamentSpec {
  return {
    seed: `${seed}:ornament`,
    family,
    palette: ["#3b2618", "#9d2f27", "#263f7c", "#356846", "#b58a2a"],
    glyphs: [
      sigils.source,
      sigils.place,
      sigils["page-continuation"],
      sigils.colophon,
    ],
  };
}

function diagnostics(
  planVariant: string,
  folio: Pick<GeneratedFolio, "scene" | "annotations">,
): GenerationDiagnostics {
  const scene = folio.scene;
  return {
    scenePremise: scene.premise.summary,
    participants: scene.participants.map(
      (participant) => `${participant.id}:${participant.name}:${participant.role}`,
    ),
    events: scene.events.map(
      (event) => `${event.id}:${event.type}:${event.summary}`,
    ),
    causalChain: scene.causalChain.map(
      (link) => `${link.fromEventId} ${link.relation} ${link.toEventId}`,
    ),
    motifs: scene.motifs.map(
      (motif) => `${motif.seed}/${motif.physical}/${motif.metaphor}`,
    ),
    contradictions: scene.contradictions.map(
      (contradiction) => contradiction.description,
    ),
    variant: planVariant,
    consumedFacts: {
      premise: [scene.premise.id],
      events: scene.narrativeFocus.primaryEventIds,
      motifs: scene.motifs.map((motif) => motif.id),
    },
    annotationEvidence: folio.annotations.map(
      (annotation) => annotation.text,
    ),
    rejectedCandidates: scene.rejectedCandidates,
  };
}

export function generateFolio(
  seed: string,
  family?: DocumentFamily,
): GeneratedFolio {
  const rng = createRng(seed);
  const trace: string[] = [];
  const { metadata, world } = createContext(seed, rng, family);
  metadata.title = `${metadata.family.replace("-", " ")} from ${metadata.place}`;
  const hands = createHands(seed, metadata);
  const sigils = createSigilLexicon(`${seed}:${metadata.manuscript}`);
  const chaos = createChaosProfile(seed, metadata);
  const pageArt = createPageArt(seed, metadata, chaos);
  const { scene, warnings: sceneWarnings } = createFolioScene(
    seed,
    metadata.family,
    rng,
    world,
  );
  const plan = writers[metadata.family](
    metadata,
    rng.fork(`plan:${metadata.family}`),
    world,
    scene,
  );
  const art: IllustrationBlock = {
    id: "illustration-1",
    type: "illustration",
    family: metadata.illustrationFamily,
    caption: `${metadata.illustrationFamily} sigil for ${scene.motifs[0].physical}`,
    spec: ornament(seed, metadata.illustrationFamily, sigils),
  };
  const artIndex = Math.min(2, plan.blocks.length);
  const blocks = [
    ...plan.blocks.slice(0, artIndex),
    art,
    ...plan.blocks.slice(artIndex),
  ];
  const annotations = plan.annotations;
  trace.push(`family variant -> ${plan.variant}`);
  trace.push(`page length -> ${plan.lengthTier}`);
  trace.push(`commentary blocks -> ${plan.commentaryBlocks}`);
  trace.push(`chaos -> ${chaos.textualStability}`);
  trace.push(
    `ornament -> ${ornament(seed, metadata.illustrationFamily, sigils)
      .glyphs.map((g) => g.role)
      .join(",")}`,
  );
  trace.push(`scene -> ${scene.premise.summary}`);
  trace.push(`scene mode -> ${scene.premise.chronicleMode ?? scene.narrativeFocus.mode}`);
  const anomalies: ScribalAnomaly[] = [];
  const allowsAnomalies =
    plan.lengthTier !== "single" && plan.lengthTier !== "brief";
  if (allowsAnomalies && rng.chance(0.62))
    anomalies.push({
      id: "anomaly-1",
      tier: "common",
      description: `Witness condition: ${metadata.condition}.`,
    });
  if (allowsAnomalies && rng.chance(0.22))
    anomalies.push({
      id: "anomaly-2",
      tier: "occasional",
      description: `A later hand notes ${scene.lexicalBindings.transmissionNote}.`,
      blockId: blocks[blocks.length - 1]?.id,
    });
  if (allowsAnomalies && rng.chance(0.04))
    anomalies.push({
      id: "anomaly-3",
      tier: "rare",
      description: `Recurring glyph: ${scene.motifs[0].scribalEcho}.`,
    });
  const folio = {
    metadata,
    world,
    scene,
    blocks,
    annotations,
    hands,
    sigils,
    pageArt,
    chaos,
    anomalies,
    warnings: sceneWarnings,
    trace,
  };
  return { ...folio, diagnostics: diagnostics(plan.variant, folio) };
}
