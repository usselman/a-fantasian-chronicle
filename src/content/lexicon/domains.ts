export const materials = [
  "cedar",
  "copper",
  "salt",
  "linen",
  "porphyry",
  "saffron",
  "soot",
  "rainwater",
  "horsehair",
  "lapis",
  "tin",
  "red clay",
] as const;
export const objects = [
  "lamp",
  "ledger",
  "seal",
  "bowl",
  "measuring cord",
  "censer",
  "gate pin",
  "relic case",
  "tally",
  "water hook",
  "fig knife",
  "ink stone",
] as const;
export const architectural = [
  "gate",
  "cistern",
  "stair",
  "courtyard",
  "hostel",
  "tower",
  "kitchen",
  "mosaic floor",
  "archive niche",
  "orchard wall",
] as const;
export const offices = [
  "judge",
  "lamp keeper",
  "cord measurer",
  "gate reader",
  "salt clerk",
  "witness elder",
  "kitchen prior",
  "banner steward",
  "archive examiner",
] as const;
export const actions = [
  "carried",
  "sealed",
  "measured",
  "copied",
  "accused",
  "omitted",
  "restored",
  "buried",
  "taxed",
  "translated",
  "forbade",
  "counted",
] as const;
export const conditions = [
  "smoked at the upper edge",
  "water-blistered near the gutter",
  "trimmed by a careless binder",
  "patched with paler vellum",
  "bitten by salt damp",
  "scraped where a name should stand",
] as const;
export const climates = [
  "coast",
  "desert march",
  "mountain house",
  "island",
  "tax province",
  "rain valley",
  "salt steppe",
] as const;
export const animalBases = [
  "ibex",
  "eel",
  "crow",
  "lizard",
  "moth",
  "beetle",
  "weevil",
  "bat",
  "owl",
  "fox",
  "serpent",
] as const;
export const plantBases = [
  "myrrh-leaf",
  "date palm",
  "blue onion",
  "rue",
  "lampwort",
  "juniper",
  "saffron crocus",
  "saltwort",
  "mosaic fern",
] as const;

export function article(noun: string): string {
  return /^[aeiou]/i.test(noun) ? `an ${noun}` : `a ${noun}`;
}

export function possessive(name: string): string {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

export function joinList(values: readonly string[]): string {
  if (values.length <= 1) return values[0] ?? "";
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
}
