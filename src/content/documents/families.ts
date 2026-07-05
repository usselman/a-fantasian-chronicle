import { world } from "../canon/world";
import type {
  AnnotationEntry,
  FolioMetadata,
  ManuscriptBlock,
  SigilRole,
} from "../../generation/model";
import type { Rng } from "../../generation/rng";

export interface DocumentPlan {
  variant: string;
  blocks: ManuscriptBlock[];
  annotations: AnnotationEntry[];
}

type Writer = (meta: FolioMetadata, rng: Rng) => DocumentPlan;
const pick = <T>(rng: Rng, xs: readonly T[]) => rng.pick(xs);
const item = (id: string, text: string, sigilRole: SigilRole) => ({
  id,
  text,
  sigilRole,
});
const paragraph = (
  id: string,
  text: string,
  dropcap = false,
): ManuscriptBlock => ({ id, type: "paragraph", text, dropcap });
const foot = (
  id: string,
  blockId: string,
  kind: AnnotationEntry["kind"],
  handId: string,
  sigilRole: SigilRole,
  text: string,
): AnnotationEntry => ({
  id,
  targetBlockId: blockId,
  anchorId: `${id}-anchor`,
  textualLayer:
    kind === "dissent"
      ? "dissent"
      : kind === "complaint"
        ? "complaint"
        : kind === "correction"
          ? "correction"
          : "witness",
  canonicalStatus: "noncanonical",
  handId,
  kind,
  sigilRole,
  text,
  placement: "footnote",
  accessibleDescription: `${kind.replace("-", " ")} note`,
});

function withAnchor(
  block: ManuscriptBlock,
  anchorId: string,
  sigilRole: SigilRole,
): ManuscriptBlock {
  if (block.type === "paragraph") {
    return {
      ...block,
      anchors: [
        { id: anchorId, blockId: block.id, label: sigilRole, sigilRole },
      ],
    };
  }
  if (block.type === "verse") {
    return {
      ...block,
      anchors: [
        { id: anchorId, blockId: block.id, label: sigilRole, sigilRole },
      ],
    };
  }
  if (block.type === "genealogy") {
    return {
      ...block,
      anchors: [
        { id: anchorId, blockId: block.id, label: sigilRole, sigilRole },
      ],
    };
  }
  return block;
}

function acceptedAddition(
  block: ManuscriptBlock,
  id: string,
  text: string,
): ManuscriptBlock {
  if (block.type !== "paragraph") return block;
  return {
    ...block,
    additions: [
      {
        id,
        text,
        annotationId: `${id}-annotation`,
        sigilRole: "canonical-interpolation",
      },
    ],
  };
}

function commonColophon(m: FolioMetadata): ManuscriptBlock {
  return {
    id: "colophon-1",
    type: "colophon",
    handId: "hand-original",
    signature: m.scribe,
    text: `Compared at ${m.place} against a leaf of ${m.manuscript}; the doubtful debts were left standing until a colder ink could be mixed.`,
  };
}

export const writers: Record<FolioMetadata["family"], Writer> = {
  chronicle: (m, r) => {
    const variant = pick(r, [
      "siege record",
      "tax revolt",
      "relic translation",
      "drought decree",
    ]);
    const ruler = pick(r, world.rulers);
    const blocks = [
      {
        id: "rubric-1",
        type: "rubric",
        text: `${m.folioNumber} ${m.place}`,
        sigilRole: "source",
      },
      paragraph(
        "p-1",
        `In ${m.date}, under ${ruler}, the ${variant} was entered beside the gate accounts of ${m.place}. The military standard crossed the porphyry steps before sunrise, and the clerk of dyed wool set three seals where the road dust had not yet dried.`,
        true,
      ),
      paragraph(
        "p-2",
        `The court blamed ${m.focus}; the ${m.tradition} blamed a vow miscounted in the lamp room. Witnesses agree on the cedar smoke, the cracked mosaic by the cistern, and the child who carried onions through the procession. They disagree on whether the banner touched the relic case.`,
      ),
      paragraph(
        "p-3",
        `A levy of date oil followed, then a remission, then a second levy written smaller. The kitchen brothers kept the first order because it mentioned salt; the archive kept the second because it mentioned obedience.`,
      ),
    ] satisfies ManuscriptBlock[];
    const p2 = withAnchor(
      blocks[2],
      "ann-chronicle-1-anchor",
      "alternate-witness",
    );
    return {
      variant,
      blocks: [
        blocks[0],
        blocks[1],
        p2,
        acceptedAddition(
          blocks[3],
          "chronicle-add-1",
          `A received clause adds that ${m.audience} sang while the tax bowls were counted.`,
        ),
        commonColophon(m),
      ],
      annotations: [
        foot(
          "ann-chronicle-1",
          "p-2",
          "witness-note",
          "hand-later",
          "alternate-witness",
          `The ${m.region} copy says the banner did touch the case, but only after the oath had ended.`,
        ),
        {
          id: "chronicle-add-1-annotation",
          targetBlockId: "p-3",
          textualLayer: "recognized-later",
          canonicalStatus: "accepted-interpolation",
          handId: "hand-later",
          kind: "canonical-addition",
          sigilRole: "canonical-interpolation",
          text: "Received insertion in the third hand.",
          placement: "inline",
          accessibleDescription: "canonical later addition",
        },
      ],
    };
  },
  "transmitted-saying": (m, r) => {
    const chain = [
      pick(r, world.people),
      pick(r, world.people),
      m.narrator,
      pick(r, world.scribes),
    ];
    return {
      variant: pick(r, [
        "long chain",
        "regional wording",
        "missing transmitter",
      ]),
      blocks: [
        {
          id: "rubric-1",
          type: "rubric",
          text: `Chain beside ${m.place}`,
          sigilRole: "person",
        },
        paragraph(
          "p-1",
          `${chain[0]} received from ${chain[1]}, who received from ${chain[2]}, who heard it while ${chain[3]} trimmed lamps for ${m.audience}. One name in the chain is rubbed thin, but the onions in the bowl are carefully numbered.`,
          true,
        ),
        {
          id: "quote-1",
          type: "quotation",
          speaker: m.narrator,
          text: `Count the cistern chain with the hand that lowered it; a covenant without rope-burn is only court ink.`,
        },
        withAnchor(
          paragraph(
            "p-2",
            `In ${m.region} the saying is applied to water rights, but the Purple Archive applies it to seals and witness fees. Both copies end with the same small stain of date syrup.`,
          ),
          "ann-saying-1-anchor",
          "doubtful-reading",
        ),
        commonColophon(m),
      ],
      annotations: [
        foot(
          "ann-saying-1",
          "p-2",
          "correction",
          "hand-editor",
          "doubtful-reading",
          "The archive hand marks the lost transmitter as probable, not proven.",
        ),
      ],
    };
  },
  hymn: (m, r) => ({
    variant: pick(r, [
      "procession antiphon",
      "seasonal refrain",
      "omitted stanza",
    ]),
    blocks: [
      {
        id: "rubric-1",
        type: "rubric",
        text: `${pick(r, ["dawn", "dust", "harvest"])} antiphon`,
        sigilRole: "feast",
      },
      {
        id: "verse-1",
        type: "verse",
        refrain: `Return the lamp to ${m.place}.`,
        lines: [
          `Remember ${m.region}, keeper of the bronze smoke,`,
          "remember the wool made red for widows,",
          "remember the cistern mouth under dust.",
        ],
      },
      withAnchor(
        {
          id: "verse-2",
          type: "verse",
          refrain: `Return the lamp to ${m.place}.`,
          lines: [
            `Let ${m.focus} be weighed without shouting,`,
            "let the cracked mosaic keep its blue,",
            "let the cold-handed scribe finish one clean line.",
          ],
        },
        "ann-hymn-1-anchor",
        "correction",
      ),
      {
        id: "verse-3",
        type: "verse",
        lines: [
          "The second choir answers lower,",
          "the gate hinge answers in iron,",
          "the road answers with salt.",
        ],
      },
      paragraph(
        "p-1",
        "When the procession turns, the soloist lowers the last phrase so the children can carry it. The response is not louder; it is steadier, like oil settling after a hurried hand.",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-hymn-1",
        "verse-2",
        "correction",
        "hand-later",
        "correction",
        "The melody mark was shifted one line down by a later singer.",
      ),
    ],
  }),
  lament: (m, r) => ({
    variant: pick(r, ["city lament", "lost manuscript", "failed harvest"]),
    blocks: [
      {
        id: "verse-1",
        type: "verse",
        lines: [
          `The salt road has eaten the sandals of ${m.narrator}.`,
          `At ${m.place} the hostel bowls are turned down.`,
          "No one oils the hinge of the north gate.",
        ],
      },
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        reason: "middle lament abraded by damp",
        estimatedLines: r.int(2, 5),
      },
      withAnchor(
        {
          id: "verse-2",
          type: "verse",
          lines: [
            `I asked for ${m.focus}; they brought a tax ledger.`,
            "I asked for water; they showed me the seal.",
            "The date trees answered with dry leaves.",
          ],
        },
        "ann-lament-1-anchor",
        "dissent",
      ),
      paragraph(
        "p-1",
        `By evening the singers had changed the refrain. They no longer named the ruler; they named the empty kitchen and the spoon laid crosswise on the bowl.`,
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-lament-1",
        "verse-2",
        "dissent",
        "hand-dissent",
        "dissent",
        "A border reader insists the ledger arrived before the request for water.",
      ),
    ],
  }),
  myth: (m, r) => ({
    variant: pick(r, [
      "origin of ink",
      "origin of taxation",
      "naming of a city",
    ]),
    blocks: [
      paragraph(
        "p-1",
        `Before the porphyry steps had names, the first lamp was hidden in a date stone and the first oath slept in a clay jar under ${m.place}.`,
        true,
      ),
      paragraph(
        "p-2",
        `The jar cracked when ${m.narrator} argued with the salt wind. From the crack came three obligations: feed the traveler, measure the cistern honestly, and never polish a relic case while a widow waits at the gate.`,
      ),
      acceptedAddition(
        paragraph(
          "p-3",
          `The myth explains why the kitchen door is opened before the archive door, even in rain. Children repeat the part about the fish; jurists prefer the part about the jar.`,
        ),
        "myth-add-1",
        `The island ending says the fish answered, but the answer was eaten by damp.`,
      ),
      commonColophon(m),
    ],
    annotations: [
      {
        id: "myth-add-1-annotation",
        targetBlockId: "p-3",
        textualLayer: "recognized-later",
        canonicalStatus: "accepted-interpolation",
        handId: "hand-later",
        kind: "canonical-addition",
        sigilRole: "canonical-interpolation",
        text: "Island ending accepted into the reading copy.",
        placement: "inline",
        accessibleDescription: "canonical later addition",
      },
    ],
  }),
  prophecy: (m, r) => ({
    variant: pick(r, [
      "symbolic action",
      "failed prophecy",
      "numbered warning",
    ]),
    blocks: [
      {
        id: "rubric-1",
        type: "rubric",
        text: `${m.place} oracle`,
        sigilRole: "omen",
      },
      paragraph(
        "p-1",
        `When the green-throated lizard crossed the court, ${m.narrator} folded a banner into a basin and said the cistern would fill after the king asked a spoon for counsel.`,
        true,
      ),
      {
        id: "list-1",
        type: "list",
        ordered: true,
        items: [
          item(
            "i-1",
            `Set ${m.focus} beneath untrimmed lamps.`,
            "prescription",
          ),
          item(
            "i-2",
            "Give salt to the gate guards before sunrise.",
            "ritual-action",
          ),
          item(
            "i-3",
            "Do not trust the ninth seal if it smells of cedar.",
            "prohibition",
          ),
        ],
      },
      withAnchor(
        paragraph(
          "p-2",
          `The defenders of the oracle say it was fulfilled in a smaller cistern. The opponents say the spoon was only a spoon, and badly washed.`,
        ),
        "ann-prophecy-1-anchor",
        "dissent",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-prophecy-1",
        "p-2",
        "dissent",
        "hand-dissent",
        "dissent",
        "The dissenting hand preserves the failed date but not the year.",
      ),
    ],
  }),
  law: (m, r) => ({
    variant: pick(r, [
      "water rights",
      "pilgrim damage",
      "inheritance clause",
      "standard left in hostel",
    ]),
    blocks: [
      {
        id: "rubric-1",
        type: "rubric",
        text: `${m.audience}`,
        sigilRole: "source",
      },
      {
        id: "list-1",
        type: "list",
        ordered: true,
        items: [
          item(
            "i-1",
            `If a pilgrim breaks an oil lamp at ${m.place}, let two measures of date oil be paid unless drought is declared.`,
            "prescription",
          ),
          item(
            "i-2",
            `If ${m.focus} is disputed, summon one judge from ${m.region} and one kitchen witness.`,
            "person",
          ),
          item(
            "i-3",
            "If a military standard is left in a hostel, no tax may be collected from the bedding until noon.",
            "prohibition",
          ),
          item(
            "i-4",
            "If the bedding is already taxed, the collector must eat without salt for one market day.",
            "correction",
          ),
        ],
      },
      withAnchor(
        paragraph(
          "p-1",
          `The frontier copy reverses the order of salt and bedding, which has caused more litigation than the broken lamp.`,
        ),
        "ann-law-1-anchor",
        "variant-copy",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-law-1",
        "p-1",
        "variant",
        "hand-editor",
        "variant-copy",
        "Archive examiners keep both orders because each has produced a paid fine.",
      ),
    ],
  }),
  hagiography: (m, r) => ({
    variant: pick(r, ["ascetic failure", "kitchen miracle", "relic dispute"]),
    blocks: [
      paragraph(
        "p-1",
        `${m.narrator} came from ${m.region} with cracked heels, a wool cord, and no talent for singing. In the kitchen of ${m.place}, the servant learned to cut onions without wasting the skins.`,
        true,
      ),
      paragraph(
        "p-2",
        `The wonder concerns ${m.focus}. Devotional copies say seven lamps relit themselves; skeptical copies say eight lamps were trimmed badly but at the correct hour.`,
      ),
      withAnchor(
        paragraph(
          "p-3",
          `At death the body was laid under the west cistern stair. The feast is kept after the first dust storm, unless the road is closed and the dates have spoiled.`,
        ),
        "ann-hagio-1-anchor",
        "alternate-witness",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-hagio-1",
        "p-3",
        "witness-note",
        "hand-later",
        "alternate-witness",
        "A kitchen witness remembers the onions more firmly than the miracle.",
      ),
    ],
  }),
  commentary: (m, r) => ({
    variant: pick(r, ["symbolic reading", "legal reading", "hostile school"]),
    blocks: [
      {
        id: "quote-1",
        type: "quotation",
        speaker: "Lemma",
        text: "The seal was warm though no hand held it.",
      },
      paragraph(
        "p-1",
        `The ${m.tradition} reads the warmth as lawful witness: not heat of miracle, but pressure of obligation upon ${m.audience}.`,
        true,
      ),
      withAnchor(
        paragraph(
          "p-2",
          `The Ashen readers object that ${m.focus} cannot testify while the gate tax remains unpaid. Their analogy uses a cracked bowl, a widow, and a ledger written in rain.`,
        ),
        "ann-commentary-1-anchor",
        "dissent",
      ),
      paragraph(
        "p-3",
        `A reconciliation is attempted by counting the seal as a place rather than a person. This satisfies the grammar and offends nearly everyone.`,
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-commentary-1",
        "p-2",
        "dissent",
        "hand-dissent",
        "dissent",
        "The hostile school copies the objection twice, perhaps from irritation rather than doctrine.",
      ),
    ],
  }),
  epistle: (m, r) => ({
    variant: pick(r, [
      "travel warning",
      "authentication note",
      "personal complaint",
    ]),
    blocks: [
      {
        id: "rubric-1",
        type: "rubric",
        text: `${m.narrator} to ${m.audience}`,
        sigilRole: "person",
      },
      paragraph(
        "p-1",
        `Peace from ${m.place}, where the rain has missed us again and the bronze censer smokes through a repaired seam. I send this by the salt road with two dates hidden in the fold.`,
        true,
      ),
      paragraph(
        "p-2",
        `Do not let the court hurry the matter of ${m.focus}. Ask for the old ledger, the one with green wax, and read the names aloud before the gate.`,
      ),
      withAnchor(
        paragraph(
          "p-3",
          `The messenger is Aruk if his sandal holds; if not, trust the woman with the blue onion basket and no one else.`,
        ),
        "ann-epistle-1-anchor",
        "alternate-witness",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-epistle-1",
        "p-3",
        "witness-note",
        "hand-editor",
        "alternate-witness",
        "Authentication mark agrees with the fold but not the messenger name.",
      ),
    ],
  }),
  parable: (m, r) => ({
    variant: pick(r, [
      "triadic action",
      "failed interpretation",
      "legal application",
    ]),
    blocks: [
      paragraph(
        "p-1",
        `A judge, a wool-dyer, and a hungry novice argued beside ${m.place} over who owned the shadow of an oil lamp.`,
        true,
      ),
      paragraph(
        "p-2",
        `The judge measured the shadow, the dyer stained it purple, and the novice warmed his hands over nothing. Therefore ${m.narrator} said: keep the lamp first, then discuss the shadow.`,
      ),
      withAnchor(
        paragraph(
          "p-3",
          `Some apply this to ${m.focus}; others say it concerns the price of wick. The novice refused both interpretations and asked for soup.`,
        ),
        "ann-parable-1-anchor",
        "dissent",
      ),
      paragraph(
        "p-4",
        `The court version stops there. The hostel version adds that the dyer later sold the purple cloth at a loss, which makes the teaching less elegant and more useful.`,
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-parable-1",
        "p-3",
        "dissent",
        "hand-dissent",
        "dissent",
        "The dissent is unusually practical and may be older than the parable.",
      ),
    ],
  }),
  genealogy: (m, r) => {
    const names = [
      m.narrator,
      pick(r, world.people),
      pick(r, world.rulers),
      pick(r, world.people),
      "the unnamed potter",
    ];
    return {
      variant: pick(r, ["adopted heir", "erased branch", "artisan insertion"]),
      blocks: [
        {
          id: "rubric-1",
          type: "rubric",
          text: `${m.region} succession`,
          sigilRole: "person",
        },
        withAnchor(
          {
            id: "genealogy-1",
            type: "genealogy",
            people: names.map((name, index) => ({
              name,
              uncertain: index === 4,
              title: index === 2 ? "ruler" : undefined,
            })),
          },
          "ann-genealogy-1-anchor",
          "doubtful-reading",
        ),
        paragraph(
          "p-1",
          `The ordinal numbers do not agree with the court list. They do agree with the potters' levy, which is why later copies scrape hardest at the last name.`,
        ),
        paragraph(
          "p-2",
          `A maternal branch enters through the date orchards and leaves through the army rolls. Two witnesses call the branch adopted; one calls it concealed; the kitchen copy merely draws a small bowl beside the disputed heir.`,
        ),
        commonColophon(m),
      ],
      annotations: [
        foot(
          "ann-genealogy-1",
          "genealogy-1",
          "correction",
          "hand-editor",
          "doubtful-reading",
          "The scraped branch probably names an adopted heir, not a servant.",
        ),
      ],
    };
  },
  bestiary: (m, r) => {
    const animal = pick(r, world.animals);
    return {
      variant: pick(r, ["field note", "medical fragment", "omen list"]),
      blocks: [
        paragraph(
          "p-1",
          `The ${animal} nests in ${m.place}. Its feet are dusty blue, and it steals lamp wicks only after market bells.`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: false,
          items: [
            item(
              "i-1",
              `${m.region}, especially dry cistern walls.`,
              "habitat",
            ),
            item(
              "i-2",
              `Ash mixed with ${pick(r, world.plants)} for sore wrists.`,
              "medicinal-use",
            ),
            item(
              "i-3",
              "Unlucky for tax collectors, favorable for kitchen fires.",
              "omen",
            ),
          ],
        },
        withAnchor(
          paragraph(
            "p-2",
            `The claim that it can read seals is from a child witness, but the child correctly described the missing tesserae.`,
          ),
          "ann-bestiary-1-anchor",
          "doubtful-reading",
        ),
        paragraph(
          "p-3",
          `Field readers are told to watch the tail before the mouth. If the tail coils toward the gate, postpone travel; if it coils toward the oven, mend the lamp wicks and ask who left flour near the reliquary.`,
        ),
        commonColophon(m),
      ],
      annotations: [
        foot(
          "ann-bestiary-1",
          "p-2",
          "witness-note",
          "hand-later",
          "doubtful-reading",
          "The field hand doubts the seal-reading but not the theft of wicks.",
        ),
      ],
    };
  },
  dream: (m, r) => ({
    variant: pick(r, [
      "impossible city",
      "procession dream",
      "later fulfillment",
    ]),
    blocks: [
      paragraph(
        "p-1",
        `${m.narrator} dreamed of ${m.place} built upside down inside a cistern, with porphyry steps descending into a sky of soot.`,
        true,
      ),
      paragraph(
        "p-2",
        `A procession walked across the ceiling carrying ${m.focus}. The gates opened inward, then inward again, until every courtyard became a smaller gate.`,
      ),
      withAnchor(
        paragraph(
          "p-3",
          `A second voice interpreted the dream as a warning about date baskets. A third voice, written later, says it was fulfilled when the blue door remained shut.`,
        ),
        "ann-dream-1-anchor",
        "variant-copy",
      ),
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        reason: "interpretation breaks off after the word spoon",
        estimatedLines: 2,
      },
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-dream-1",
        "p-3",
        "variant",
        "hand-later",
        "variant-copy",
        "The third voice uses a different ink and knows the later gate tax.",
      ),
    ],
  }),
  calendar: (m, r) => ({
    variant: pick(r, [
      "drought substitution",
      "court calendar conflict",
      "kitchen observance",
    ]),
    blocks: [
      { id: "rubric-1", type: "rubric", text: `${m.date}`, sigilRole: "date" },
      {
        id: "list-1",
        type: "list",
        ordered: true,
        items: [
          item(
            "i-1",
            `Before sunrise, wash the ${pick(r, world.objects)} and leave the water for travelers.`,
            "ritual-action",
          ),
          item(
            "i-2",
            "At noon, eat dates with salt unless the cistern is below the third mark.",
            "feast",
          ),
          item(
            "i-3",
            `In ${m.region}, omit the purple cloth when ${m.focus} is named.`,
            "prohibition",
          ),
          item(
            "i-4",
            "During drought, substitute blue onion skins for lampwort and do not sing the high response.",
            "correction",
          ),
        ],
      },
      withAnchor(
        paragraph(
          "p-1",
          `The monastery kitchen observes this one day late when onions are scarce, and the court pretends not to notice if the tax bowl is full.`,
        ),
        "ann-calendar-1-anchor",
        "variant-copy",
      ),
      commonColophon(m),
    ],
    annotations: [
      foot(
        "ann-calendar-1",
        "p-1",
        "variant",
        "hand-dissent",
        "variant-copy",
        "The court copy rejects the onion delay but preserves the tax exception.",
      ),
    ],
  }),
};
