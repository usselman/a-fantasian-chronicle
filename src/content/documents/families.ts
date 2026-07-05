import { world } from '../canon/world';
import type { FolioMetadata, ManuscriptBlock } from '../../generation/model';
import type { Rng } from '../../generation/rng';

type Writer = (meta: FolioMetadata, rng: Rng) => ManuscriptBlock[];
const id = (type: string, n: number) => `${type}-${n}`;
const pick = <T>(rng: Rng, xs: readonly T[]) => rng.pick(xs);

export const writers: Record<FolioMetadata['family'], Writer> = {
  chronicle: (m, r) => [
    { id: id('rubric', 1), type: 'rubric', text: `From ${m.manuscript}, concerning ${m.place}` },
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `In ${m.date}, during the ${m.era}, the standard of ${pick(r, world.rulers)} was carried past the ${pick(r, world.objects)} at ${m.place}. ${m.narrator} says the cedar smoke lay so low that the tax clerks wrote by touch.` },
    { id: id('p', 2), type: 'paragraph', text: `The ${m.tradition} blamed ${m.focus}; the harbor judges blamed the drought and the cracked mosaics by the gate. Three bronze censers were pledged for repairs, though one witness remembers only onions and refuses the count of kings.` },
    { id: id('gloss', 1), type: 'gloss', hand: 'dissenting', text: `Later hand: this is the account from ${m.region}; the Purple Archive preserves another.` }
  ],
  'transmitted-saying': (m, r) => [
    { id: id('rubric', 1), type: 'rubric', text: `A chain heard beside ${m.place}` },
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `${pick(r, world.people)} received from ${pick(r, world.people)}, who received from ${m.narrator}, who heard it when the oil lamps were being trimmed for ${m.audience}.` },
    { id: id('quote', 1), type: 'quotation', speaker: m.narrator, text: `When the cistern chain is counted, count also the hand that lowered it; a covenant without the rope-burn is only court ink.` },
    { id: id('gloss', 1), type: 'gloss', hand: 'later', text: `Judgment: reliable in the matter of lamps, uncertain in the matter of the king's name.` }
  ],
  hymn: (m, r) => [
    { id: id('rubric', 1), type: 'rubric', text: `For low voices at the ${pick(r, ['dawn washing', 'date harvest', 'repair of the gate'])}` },
    { id: id('verse', 1), type: 'verse', refrain: `Return the lamp to ${m.place}.`, lines: [`O Keeper of the bronze smoke, remember ${m.region},`, `remember the wool dyed red for widows,`, `remember the cistern mouth under dust.`] },
    { id: id('verse', 2), type: 'verse', refrain: `Return the lamp to ${m.place}.`, lines: [`Let ${m.focus} be weighed without shouting,`, `let the cracked mosaic keep its blue,`, `let the hungry scribe finish one clean line.`] }
  ],
  lament: (m, r) => [
    { id: id('verse', 1), type: 'verse', lines: [`The salt road has eaten the sandals of ${m.narrator}.`, `At ${m.place} the hostel bowls are turned down.`, `No one oils the hinge of the north gate.`] },
    { id: id('lacuna', 1), type: 'lacuna', reason: 'middle line abraded by damp', estimatedLines: r.int(1, 3) },
    { id: id('verse', 2), type: 'verse', lines: [`I asked for ${m.focus}; they brought a tax ledger.`, `I asked for water; they showed me the seal.`, `The date trees answered with dry leaves.`] }
  ],
  myth: (m) => [
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `Before the porphyry steps had names, the first lamp was hidden in a date stone and the first oath slept in a clay jar under ${m.place}.` },
    { id: id('p', 2), type: 'paragraph', text: `The jar cracked when ${m.narrator} argued with the salt wind. From the crack came three obligations: feed the traveler, measure the cistern honestly, and never polish a relic case while a widow waits at the gate.` },
    { id: id('gloss', 1), type: 'gloss', hand: 'first', text: `The island copies add a fish, but its answer is missing.` }
  ],
  prophecy: (m, r) => [
    { id: id('rubric', 1), type: 'rubric', text: `Oracle delivered at ${m.place}` },
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `Thus spoke ${m.narrator} when the green-throated lizard crossed the court: the banner will be folded before the cistern fills, and ${pick(r, world.rulers)} will ask a spoon for counsel.` },
    { id: id('list', 1), type: 'list', ordered: true, items: [`Set ${m.focus} beneath untrimmed lamps`, 'Give salt to the gate guards before sunrise', 'Do not trust the ninth seal if it smells of cedar'] }
  ],
  law: (m) => [
    { id: id('rubric', 1), type: 'rubric', text: `Canons for ${m.audience}` },
    { id: id('list', 1), type: 'list', ordered: true, items: [`If a pilgrim breaks an oil lamp at ${m.place}, let two measures of date oil be paid unless drought is declared.`, `If ${m.focus} is disputed, summon one judge from ${m.region} and one kitchen witness.`, 'If a military standard is left in a hostel, no tax may be collected from the bedding until noon.'] },
    { id: id('gloss', 1), type: 'gloss', hand: 'dissenting', text: 'A marginal creature points at clause two as if offended.' }
  ],
  hagiography: (m) => [
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `${m.narrator} came from ${m.region} with cracked heels, a wool cord, and no talent for singing. In the kitchen of ${m.place}, the saint learned to cut onions without wasting the skins.` },
    { id: id('p', 2), type: 'paragraph', text: `The wonder attributed to this servant concerns ${m.focus}. Devotional copies say seven lamps relit themselves; skeptical copies say eight lamps were merely trimmed badly but at the correct hour.` },
    { id: id('rubric', 1), type: 'rubric', text: `Burial: under the west cistern stair, feast kept after the first dust storm.` }
  ],
  commentary: (m) => [
    { id: id('quote', 1), type: 'quotation', speaker: 'Lemma', text: `The seal was warm though no hand held it.` },
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `The ${m.tradition} interprets the warmth as lawful witness: not heat of miracle, but pressure of obligation upon ${m.audience}.` },
    { id: id('p', 2), type: 'paragraph', text: `The Ashen readers object that ${m.focus} cannot testify while the gate tax remains unpaid. Their note is useful, though written over a recipe for lentils.` },
    { id: id('gloss', 1), type: 'gloss', hand: 'later', text: `Green hand: compare the Blue Cistern copy, folio not supplied.` }
  ],
  epistle: (m) => [
    { id: id('rubric', 1), type: 'rubric', text: `Letter from ${m.narrator} to ${m.audience}` },
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `Peace from ${m.place}, where the rain has missed us again and the bronze censer smokes through a repaired seam. I send this by the salt road with two dates hidden in the fold.` },
    { id: id('p', 2), type: 'paragraph', text: `Do not let the court hurry the matter of ${m.focus}. Ask for the old ledger, the one with green wax, and read the names aloud before the gate.` }
  ],
  parable: (m) => [
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `A judge, a wool-dyer, and a hungry novice argued beside ${m.place} over who owned the shadow of an oil lamp.` },
    { id: id('p', 2), type: 'paragraph', text: `The judge measured the shadow, the dyer stained it purple, and the novice warmed his hands over nothing. Therefore ${m.narrator} said: keep the lamp first, then discuss the shadow.` },
    { id: id('gloss', 1), type: 'gloss', hand: 'first', text: `Applied to ${m.focus}, though not without complaint.` }
  ],
  genealogy: (m, r) => {
    const names = [m.narrator, pick(r, world.people), pick(r, world.rulers), pick(r, world.people), 'the unnamed potter'];
    return [
      { id: id('rubric', 1), type: 'rubric', text: `Succession remembered in ${m.region}` },
      { id: id('genealogy', 1), type: 'genealogy', people: names, note: `The third branch is scraped away where ${m.focus} should appear.` },
      { id: id('gloss', 1), type: 'gloss', hand: 'dissenting', text: 'Later copies omit the potter, which explains too much.' }
    ];
  },
  bestiary: (m, r) => [
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `The ${pick(r, world.animals)} nests in the broken mosaics near ${m.place}. Its feet are dusty blue, and it steals lamp wicks only after market bells.` },
    { id: id('list', 1), type: 'list', ordered: false, items: [`Habitat: ${m.region}`, `Use: ash mixed with ${pick(r, world.plants)} for sore wrists`, `Sign: unlucky for tax collectors, favorable for kitchen fires`] },
    { id: id('gloss', 1), type: 'gloss', hand: 'later', text: 'Dubious: the claim that it can read seals is from a child witness.' }
  ],
  dream: (m) => [
    { id: id('p', 1), type: 'paragraph', dropcap: true, text: `${m.narrator} dreamed of ${m.place} built upside down inside a cistern, with porphyry steps descending into a sky of soot.` },
    { id: id('p', 2), type: 'paragraph', text: `A second voice interpreted the dream: ${m.focus} must be carried through the city gate before the date baskets are counted. One blue door in the vision remained unopened.` },
    { id: id('lacuna', 1), type: 'lacuna', reason: 'interpretation breaks off after the word spoon', estimatedLines: 2 }
  ],
  calendar: (m, r) => [
    { id: id('rubric', 1), type: 'rubric', text: `${m.date}: local observance at ${m.place}` },
    { id: id('list', 1), type: 'list', ordered: true, items: [`Before sunrise, wash the ${pick(r, world.objects)} and leave the water for travelers.`, `At noon, eat dates with salt unless the cistern is below the third mark.`, `In ${m.region}, omit the purple cloth when ${m.focus} is named.`] },
    { id: id('gloss', 1), type: 'gloss', hand: 'later', text: 'The monastery kitchen observes this one day late when onions are scarce.' }
  ]
};
