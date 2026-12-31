import type { Writer } from "./leaf";

export const hymn: Writer = (l) => {
  const {
    pick,
    verse,
    rubric,
    invocation,
    answer,
    vessel,
    hour,
    place,
    site,
    gift,
    office,
    signLine,
    trade,
    season,
  } = l;
  const [choir, call, reply, titles] = pick([
    [
      "At the opening of the gates",
      "Draw back the bolt, draw back the bone,",
      "The hinge of the heart is singing.",
      [
        "Draw back the bone",
        "Who sings in the hinge?",
        `Open, ${place}`,
        `${invocation}, let us in`,
        `The gate song of ${place}`,
        `Unbar the gates at ${hour}`,
        `Hear the hinge, ${invocation}`,
      ],
    ],
    [
      "For two choirs across water",
      "What do you see on the farther bank?",
      "Our mouths on the lips of the river.",
      [
        "On the lips of the river",
        "Who answers from the bank?",
        `Two shores of ${place}`,
        `Across the water, ${invocation}`,
        `The boat song of ${place}`,
        `Water music for ${vessel}`,
        `Our voices meet at ${hour}`,
      ],
    ],
    [
      "While the novices are washed",
      "Whose is the hair in the teeth of the comb?",
      "Ours is the head that bows.",
      [
        "Hair in the teeth of the comb",
        "Ours is the head that bows",
        `Wash us, ${invocation}`,
        `The first washing at ${place}`,
        `Novices of ${place}, bow down`,
        `Over ${vessel}, a blessing`,
        `At ${site} we are made clean`,
      ],
    ],
    [
      "At the lifting of the bier",
      "How shall we carry the weight of a name?",
      "Shoulder to shoulder, singing.",
      [
        "Shoulder to shoulder",
        "How heavy is a name?",
        `Lift with us, ${invocation}`,
        `The bearers of ${place}`,
        `A name carried through ${place}`,
        `Raise ${vessel} high`,
        `From ${site} we bear you`,
      ],
    ],
    [
      "For the last watch",
      "Who keeps a light in the hills of sleep?",
      "One who has never closed an eye.",
      [
        "In the hills of sleep",
        "Whose eye stays open?",
        `Keep watch, ${invocation}`,
        `One light over ${place}`,
        `The wakeful ones of ${place}`,
        `Vigil beside ${vessel}`,
        `Till ${hour}`,
      ],
    ],
    [
      "When the bread is broken",
      "Where does the knife divide the world?",
      "Here in the hollow of a loaf.",
      [
        "In the hollow of a loaf",
        "Where does the knife divide the world?",
        `Break bread, ${invocation}`,
        `The common loaf of ${place}`,
        `A portion for ${place}`,
        `Set ${vessel} among us`,
        `Bread for ${season}`,
      ],
    ],
    [
      "At the return of the boats",
      "Haul on the rope of the morning star,",
      "The far deep comes in hand over hand.",
      [
        "Hand over hand",
        "Haul on the morning star",
        `Bring us in, ${invocation}`,
        `Landfall at ${place}`,
        `${place}, receive your own`,
        `Bring ${vessel} ashore`,
        `The boats come home at ${hour}`,
      ],
    ],
    [
      "For the bare feet of the dancers",
      "Strike from the stone a sound of wings,",
      "A little dust goes up in glory.",
      [
        "A little dust goes up in glory",
        "Wings in the stone",
        `Turn with us, ${invocation}`,
        `The bare feet of ${place}`,
        `${place}, strike the ground`,
        `We circle ${vessel}`,
        `At ${site}, a dance`,
      ],
    ],
  ] as const);
  l.meta.title = l.heading(titles);
  const alternating = l.chance(0.5);
  rubric(choir, "feast");
  verse(
    pick([
      [
        `O ${invocation},`,
        `Come by way of ${site},`,
        `Come with the smell of ${season},`,
        "Come as the blood comes back to a hand",
        "That has slept beneath the body.",
      ],
      [
        call,
        reply,
        `O ${invocation},`,
        `We have set ${vessel} in your way.`,
        "Turn aside into our house.",
      ],
      [
        `Before ${place} had a wall,`,
        "Before the wall cast a shadow,",
        "Before the shadow told the hour,",
        `You were here, ${invocation}.`,
      ],
      [
        `It is ${hour}.`,
        `Wake, ${invocation}.`,
        "We have opened all the shutters.",
        "We have put our mouths to the morning",
        "And the morning has begun to sound.",
      ],
    ]),
    answer,
  );
  if (!l.short)
    verse(
      pick([
        [
          `Bless the ${trade} coming late,`,
          `Bringing ${gift},`,
          "Bless the one who brings no offering,",
          "Who has sold the very basket,",
          "Who has brought the two hands open.",
        ],
        [
          "We bring the heat of the crowded room,",
          "We bring the breath on the window,",
          "We bring the small clear place in the breath",
          "Where a child has drawn a door.",
        ],
        [
          `From ${site} a hundred voices,`,
          "From the beds of the sick a hundred more,",
          "From the house with the broken lintel",
          "One voice, one voice, like a nail of gold.",
        ],
        [
          "Take the first note from the throat of the dove,",
          "The second from the rasp of the saw,",
          "The third from the space between two blows",
          "Of the hammer that builds your house.",
        ],
      ]),
      alternating ? reply : answer,
    );
  verse(
    [
      pick([
        `Remember, ${place}, the hour of the sign.`,
        `We were gathered about ${vessel}.`,
        `Once, at ${hour}, you bent near.`,
      ]),
      signLine,
      ...pick([
        [
          "Then even the teeth of the dumb",
          "Grew warm with the labor of praise.",
        ],
        [
          "Our knees went down like grain in a wind.",
          "We rose with the grain, all gold.",
        ],
        [
          "The mothers broke off in the middle of scolding.",
          "The children kept the silence whole.",
        ],
      ]),
    ],
    answer,
  );
  if (l.long) {
    rubric(
      pick([
        "The smaller voices",
        "Under the breath",
        "One voice at the door",
        "The descent by half tones",
      ]),
      "ritual-action",
    );
    verse(
      [
        call,
        reply,
        office + ".",
        ...pick([
          [
            "What shall we do with the trembling?",
            "Give it to the tambourine.",
          ],
          [
            "What shall we do with our fear?",
            "Teach it the measure of the dance.",
          ],
          [
            "Where shall we lay down our grief?",
            "Here, in the pause before the answer.",
          ],
        ]),
      ],
      alternating ? reply : answer,
    );
  }
  if (l.dense)
    verse([
      `At ${site} let the stones sing,`,
      "In the stone let the vein sing,",
      "In the vein the speck of silver,",
      "In the silver the drowned star,",
      `In the star your name, ${invocation}.`,
    ]);
  verse(
    pick([
      [
        `Go quietly now through ${place}.`,
        "A single coal under a world of ash",
        "Can make a summer in the hand.",
        `Go quietly, ${invocation}.`,
      ],
      [
        "When the last of us runs out of breath",
        "And the hall is empty of singing,",
        `Let ${vessel} take up the note,`,
        "Let the note go on without us.",
      ],
      [
        `O ${invocation},`,
        "Keep one mouthful of our song",
        "For the hour we forget the tune,",
        "For the ear sealed up with earth.",
      ],
      [
        "Now give us back our common voices,",
        "The cry of the market, the quarrel at noon,",
        "And under each the long low string",
        "Still sounding, still sounding.",
      ],
    ]),
    answer,
  );
  return choir + (alternating ? " / alternating" : " / unison");
};

export const lament: Writer = (l) => {
  const {
    verse,
    pick,
    rubric,
    other,
    vessel,
    site,
    place,
    hour,
    season,
    gift,
    signLine,
    trace,
    invocation,
  } = l;
  const [loss, first, last, response, dedications] = pick([
    [
      "The little swimmer",
      [
        "Your sandals are full of river sand.",
        "I have emptied them twice today.",
        "How small your feet were on the earth,",
        "How large the circles on the water.",
      ],
      [
        "With a thumb I smooth the river flat.",
        "A water beetle starts the circles.",
      ],
      "Come up for air, my love.",
      [
        "For a child taken by the river",
        "On emptying a pair of sandals",
        `For the drowned child of ${place}`,
      ],
    ],
    [
      "Brother gone to war",
      [
        "You left your laughing tooth at home,",
        "The one the captain broke.",
        "I carry it loose among the lentils",
        "And find it in the sieve each night.",
      ],
      ["A white thing clicks against the rim.", "For half a breath you laugh."],
      "There is a gap in every rank.",
      [
        "Sung over the evening sieve",
        "For a brother under arms",
        `For one missing from the ranks of ${place}`,
      ],
    ],
    [
      "The abandoned city",
      [
        `They took you down, ${place}, stone by stone.`,
        "The little lizards ran before the carts.",
        "Each had a different house to mourn,",
        "Each a different patch of sun.",
      ],
      ["On a hot wall far from home", "A small green throat goes beating."],
      "Where is the shade of my door?",
      [
        "On the removal of the stones",
        `After the fall of ${place}`,
        `For the little lizards of ${place}`,
      ],
    ],
    [
      "A mother’s hands",
      [
        "I am older than you ever were.",
        "This morning as I plaited my hair",
        "Your hands came out of my sleeves",
        "And I was very still.",
      ],
      [
        "The braid is finished, tight and even.",
        "I dare not let my fingers go.",
      ],
      "Mother, do the other side.",
      [
        "While the daughter braids her hair",
        "For the mother who died young",
        "On outliving one’s mother",
      ],
    ],
    [
      "The lost tongue",
      [
        "They buried the last woman of our speech.",
        "In her mouth went down the names",
        "Of the twelve small winds of autumn",
        "And the word for sorrow after joy.",
      ],
      ["A wind has risen from the south.", "I know it as one knows a face."],
      "Say it once for me.",
      [
        "At the burial of a language",
        `For the last speaker in ${place}`,
        "On the twelve winds of autumn",
      ],
    ],
    [
      "At the loom",
      [
        "I cut your work down from the frame.",
        "The little deer stops at the shoulder.",
        "Ahead of it, a field of thread.",
        "Behind, the finished wood.",
      ],
      [
        "All night in the unworked meadow",
        "Something moved from side to side.",
      ],
      "Who will finish the running?",
      [
        "For the weaver who left the deer unfinished",
        "On cutting down the cloth",
        `The unfinished hunt of ${place}`,
      ],
    ],
    [
      "After the fever",
      [
        "Two cups of water by the bed.",
        "One for the cloth, one for the lips.",
        "All the days of my life I shall set out",
        "Two cups of water by the bed.",
      ],
      ["In one the moon is still.", "In one it trembles."],
      "Cool now, cool now.",
      [
        "For the empty bed",
        "On setting out water",
        `Two cups at ${hour}`,
      ],
    ],
  ]);
  rubric(l.heading([loss, ...dedications]), "person");
  verse(first, response);
  if (!l.short)
    verse(
      pick([
        [
          `It was ${hour}.`,
          `I walked the length of ${site},`,
          "Counting the things I could tell you of",
          "If I could tell you of this walk.",
        ],
        [
          `Since ${season} I sleep in my clothes.`,
          "Let the messenger come.",
          "I can be up and out in the road",
          "Before the second knock.",
        ],
        [
          `I carried ${gift} to ${site}.`,
          "What a poor bribe for the keepers of night.",
          "They took it. They take everything.",
          "They held the door a finger wide.",
        ],
        [
          `A whole year went over ${place}.`,
          "I wore a path around the year",
          "And came again to the selfsame stone",
          "Where I had sat to take off my shoes.",
        ],
      ]),
    );
  verse(
    [
      `They brought me ${vessel}.`,
      pick([
        "They recited the old astonishment.",
        "This is what the singers promised me.",
        "I heard them telling it in the street.",
      ]),
      signLine,
      `All this you could do, O ${invocation},`,
      "And one small thing you would not.",
    ],
    response,
  );
  if (l.long)
    verse([
      trace,
      ...pick([
        [
          "I put my ear to the smallest sound.",
          "Is it you in the leaf, in the hinge,",
          "In the rain coming loose from the eaves?",
        ],
        [
          "I have worn out the knees of my dress.",
          "I have worn two hollows in the stone.",
          "The stone has begun to fit me.",
        ],
        [
          "I put away the mourning things.",
          "I took them out to air in the sun.",
          "The sun went down. I put them on.",
        ],
      ]),
    ]);
  if (l.dense)
    verse(
      [
        `Let ${site} be shut for a day.`,
        "Let the sellers of flowers go home.",
        "Let the dogs have the road to themselves",
        "To follow a scent to the end of the world.",
      ],
      response,
    );
  verse(
    [
      pick([
        `O ${other}, come and sit beside me.`,
        `At ${hour} I begin again.`,
        `I have hidden ${vessel} from the dawn.`,
      ]),
      ...last,
    ],
    response,
  );
  return loss;
};
