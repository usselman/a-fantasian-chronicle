import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const fragmentCorpus: readonly CorpusEntry[] = [
  ...entries("fragment-transition", "global", "action", [
    "before <TURN>", "after the seventh bell", "though no witness agreed",
    "as every copy records", "except in <MANUSCRIPT>", "beneath the broken seal",
    "until the lamps failed", "without counting the dead", "while the scribes argued",
    "which later hands deny", "after the river changed its name", "before the ash calendar began",
    "under linen stiff with rain", "where the older road divides", "unless <EVIDENCE> is false",
    "because <PRESSURE> reached the kitchens", "when the bronze measure cracked",
    "as the western recension insists", "after <RITUAL> but before bread", "beside the unburied cord",
  ], ["fragment", "transition"], 1, "fragment"),
  ...entries("skeleton-parallel", "global", "witness", [
    "The first hand counted", "The second hand denied", "The third hand erased",
    "Not because the gate opened", "But because the witness profited",
    "Some copies preserve", "Others insist", "Still others omit",
    "Where one saw bread", "Where another counted tribute",
    "He brought the seal", "He counted the bowls", "He forgot the names",
    "One road carried soldiers", "Another carried the displaced",
  ], ["skeleton", "parallel", "rhetorical"], 1, "skeleton"),
  ...entries("formula-fragment", "global", "opening", [
    "In the <TURN> year", "Before the second harvest", "On the day when <MOTIF> was carried",
    "Let the witness who remembers", "If <OBJECT> is broken", "Certain copies preserve",
    "At the closing of the eastern gate", "When the temple kitchens open",
    "Concerning the debt beneath <PLACE>", "From the copy kept by <INSTITUTION>",
  ], ["fragment", "formula", "rhetorical"], 1, "fragment"),
];
