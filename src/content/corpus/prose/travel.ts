import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const travelCorpus: readonly CorpusEntry[] = [
  ...entries("travel-opening", "epistle", "opening", [
    "From the salt road beyond <PLACE>, I write before the ferry closes.",
    "We left at first light with linen, cedar oil, and one disputed map.",
    "The road north begins at the market scale and ends at a broken bell.",
    "Beyond <PLACE>, every inn keeps a different calendar.",
    "This letter follows the caravan by a slower and more honest route.",
  ], ["travel", "opening", "geography"], 2),
  ...entries("travel-setting", "epistle", "setting", [
    "Border stones lean west where the mountain wind is strongest.",
    "The ferry court hears debt cases between the second and third crossing.",
    "Rainwater gathers in the wheel ruts and tastes of bronze.",
    "At the high market, salt buys wool but not testimony.",
    "Cedar roofs mark the villages that survived the last ash season.",
    "The southern road is safe except where every guide says it is safe.",
  ], ["travel", "setting", "custom", "material"], 2),
  ...entries("travel-action", "epistle", "action", [
    "We crossed the river on grain sacks while the ferryman judged a marriage debt.",
    "Merchants bound the lamp oil with linen and buried the bronze beneath dates.",
    "At each toll, <NARRATOR> showed the seal and concealed the account.",
    "The caravan lowered its bells before entering the mourning district.",
    "We traded broken cord for rainwater and kept both receipts.",
    "Pilgrims carried <RELIC> uphill while mules carried the offerings down.",
  ], ["travel", "action", "trade", "gesture"], 2),
  ...entries("travel-witness", "epistle", "witness", [
    "The hill recension gives the river another name.",
    "Every ferryman denies the bridge was ever finished.",
    "Market elders count the harvest from the first dust storm.",
    "<MANUSCRIPT> describes the pass before the landslide; local songs begin after it.",
    "Three inns preserve three versions of the same vanished road.",
  ], ["travel", "witness", "regional-tradition"], 2),
  ...entries("travel-consequence", "epistle", "consequence", [
    "By the coast, our cedar had become incense and our salt had become tax.",
    "The delayed caravan changed the feast day in two villages.",
    "Because the ferry failed, the market became a court for seven weeks.",
    "The new road brought physicians, soldiers, and unfamiliar measures.",
    "After the pass closed, letters traveled by the river and arrived damp with corrections.",
  ], ["travel", "consequence", "trade"], 2),
  ...entries("travel-ambiguity", "epistle", "ambiguity", [
    "No map agrees where the border crosses the reeds.",
    "The inn sign may depict a mountain or a folded cloak.",
    "Local witnesses deny the dangerous crossing while charging for guides.",
    "The road continues east on paper and north beneath our feet.",
    "A boundary inscription names a kingdom absent from every other account.",
  ], ["travel", "ambiguity", "geography"], 2),
];
