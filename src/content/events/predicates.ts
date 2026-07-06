export type PredicateKind =
  | "founded"
  | "destroyed"
  | "translated"
  | "copied"
  | "sealed"
  | "accused"
  | "denied"
  | "witnessed"
  | "inherited"
  | "measured"
  | "taxed"
  | "healed"
  | "dreamed"
  | "prohibited"
  | "commanded"
  | "omitted"
  | "restored"
  | "buried";

export interface PredicateDefinition {
  kind: PredicateKind;
  transitive: boolean;
  families: readonly string[];
  consequenceTags: readonly string[];
}

export const predicates: PredicateDefinition[] = [
  {
    kind: "translated",
    transitive: true,
    families: ["chronicle", "hagiography"],
    consequenceTags: ["feast", "riot", "inquiry"],
  },
  {
    kind: "copied",
    transitive: true,
    families: ["commentary", "epistle"],
    consequenceTags: ["variant", "correction"],
  },
  {
    kind: "measured",
    transitive: true,
    families: ["law", "calendar"],
    consequenceTags: ["tax", "boundary"],
  },
  {
    kind: "dreamed",
    transitive: true,
    families: ["dream", "prophecy"],
    consequenceTags: ["interpretation", "dissent"],
  },
  {
    kind: "omitted",
    transitive: true,
    families: ["genealogy", "lament"],
    consequenceTags: ["erasure", "dispute"],
  },
];
