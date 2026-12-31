import type { Writer } from "./leaf";

export const parable: Writer = (l) => {
  const {
    pick,
    p,
    place,
    trade,
    vessel,
    other,
    site,
    sign,
    hour,
    gift,
    answer,
    act,
    effect,
  } = l;
  const [kind, trouble, question, turn, ending, titles] = pick([
    [
      "the price",
      `A ${trade} at ${site} asked a copper to see ${vessel}. People paid gladly. A girl with no money put her eye to a crack in the wall.`,
      "Has she stolen a whole sight, or only the width of the crack?",
      "The girl held out her empty hand and asked the keeper to look into it for as long as she had looked through the wall.",
      "By dusk the queue was at her hand. The keeper paid a copper to stand in it.",
      [
        "A copper for an eyeful",
        "How wide is a sight?",
        "The girl at the crack in the wall",
        `What the ${trade} charged for looking`,
        `A hole in the wall at ${site}`,
        `${other} on the price of seeing`,
        `Who paid to see ${vessel}?`,
      ],
    ],
    [
      "division",
      `Two sons inherited ${vessel}. The elder demanded half by weight and the younger half by time. They brought a saw and a water clock to ${site}.`,
      "Which half shall we give to our sister?",
      "Their sister took the saw and cut the water clock in two. All afternoon the brothers tried to gather up her share of time.",
      "Only when the ground was dry did they notice what she had taken.",
      [
        "Half by weight, half by time",
        "An inheritance of water",
        "What fell to the sister?",
        "The saw and the water clock",
        `How two sons divided ${vessel}`,
        `The heirs of ${place}`,
        `Three shares in ${vessel}`,
      ],
    ],
    [
      "the loan",
      `A ${trade} borrowed ${vessel} from a neighbor. On returning it the borrower added ${gift}, saying that in the warmth of the house the holy thing had borne a child.`,
      "Will you lend me the mother once more?",
      "A month passed. The neighbor came to collect. The borrower came out in mourning clothes and invited the neighbor in to weep.",
      "The neighbor who had believed in the birth was bitterly offended at the death.",
      [
        "On lending a mother twice",
        `What was born in the house of the ${trade}?`,
        `How ${vessel} bore a child`,
        "A neighbor in mourning",
        `The ${trade} and the credulous lender`,
        `What came home with ${vessel}?`,
        `Who weeps for ${vessel}?`,
      ],
    ],
    [
      "the copy",
      `A ruler had twelve copies made of ${vessel} and hid the true one among them. A ${trade} was summoned from ${site} to pick it out on pain of losing a hand.`,
      "May I first make one more?",
      "The worker spent the night making a thing so clumsy that every eye went straight to it. The ruler alone looked anxiously at another.",
      "By then the worker knew where to put both hands.",
      [
        "One more likeness",
        "Which of the thirteen?",
        `The ${trade} at court`,
        `How a ${trade} kept both hands`,
        "The ruler’s eye",
        `Twelve copies of ${vessel}`,
        `Which hand will the ${trade} lose?`,
      ],
    ],
    [
      "safekeeping",
      `To keep ${vessel} safe from thieves, a ${trade} dug a hole and buried it under ${site}. Every night the keeper went back to feel whether the earth had been disturbed.`,
      "How did you know where to dig?",
      "The thief showed the keeper a narrow path of beaten earth, clear as a finger drawn through flour.",
      "For the first time the keeper went home by a different road.",
      [
        "A road made in secret",
        "Who showed the thief?",
        `How to hide ${vessel}`,
        `The ${trade} who walked by night`,
        `Under ${site}`,
        `The thief and the ${trade}`,
        `Footsteps in ${place}`,
      ],
    ],
    [
      "mercy",
      `A hungry man broke into the sanctuary at ${site} and came out carrying ${vessel}. His pursuer, a ${trade}, caught him resting beneath a fig tree.`,
      "If I give it back, what will I carry home to my children?",
      "The pursuer went back to the sanctuary, took the bread set before the holy image and broke it into as many pieces as the man had children.",
      "Next morning the image had crumbs in the corners of its mouth.",
      [
        "Crumbs",
        "Under the fig tree",
        "Who fed the image?",
        `The ${trade} and the hungry man`,
        `How ${vessel} came to be stolen`,
        `Bread from ${site}`,
        `A theft in ${place}`,
      ],
    ],
    [
      "the two roads",
      `A ${trade} asked a blind traveler for the shortest way to ${site}. The traveler described the long road past every house of mourning in ${place}.`,
      "Have you never heard of the little bridge?",
      "At each house on the longer road someone came out to walk beside the stranger. At the last house they lifted the tired traveler onto their shoulders.",
      "Those who took the bridge arrived early enough to see the procession and turned back to join it.",
      [
        "Which road is shorter?",
        "The bridge and the procession",
        `A blind guide to ${place}`,
        `The long way to ${site}`,
        `How a ${trade} learned the way`,
        `Two roads through ${place}`,
        "Those who arrived first",
      ],
    ],
    [
      "the pupil",
      `A ${trade} took a silent pupil. For seven years the only task given the child was to dust ${vessel}. In the eighth year the pupil put down the rag.`,
      "Whose hand shall I dust away last?",
      "The teacher examined the polished surface. There, in the one dull place, was the small print of the hand that had steadied the work.",
      "There was no answer. The teacher took the rag and held out the other hand.",
      [
        "Seven years with a rag",
        "Whose hand shall I dust away last?",
        `The ${trade} and the silent pupil`,
        `A handprint on ${vessel}`,
        "The eighth year",
        `Who taught the ${trade}?`,
        `How to polish ${vessel}`,
      ],
    ],
  ] as const);
  l.meta.title = l.heading(titles);
  p(
    pick([
      `Once in ${place}, where they say that ${sign}, a child asked ${other} what a holy thing was worth. This was the story told in reply.`,
      `When ${other} taught at ${site}, the pupils used to interrupt the account of how ${sign}. One morning the teacher set the account aside.`,
      `At ${hour} a stranger came looking for ${other}. “I know how ${sign},” the stranger said. “Give me the teaching meant for those who doubt it.”`,
    ]),
  );
  p(trouble);
  if (l.long)
    p(
      pick([
        `Here ${other} stopped and asked us to sit in pairs. One in each pair was to be the one with something to lose. It took us a very long time to settle who that was.`,
        `At this point a ${trade} in the crowd laughed aloud, ${act} and said the story had happened just so in ${place}. ${effect}`,
        `Several of the children had heard the tale before. They began to prompt the teller, each calling out a different ending. ${other} waited until they fell quiet.`,
      ]),
    );
  if (l.chance(0.62)) l.quote("The question", question);
  else
    p(
      `At ${hour}, in the hearing of them all, the question was put. “${question}”`,
    );
  if (l.chance(0.21)) l.gap();
  p(`${turn} ${ending}`);
  if (!l.short)
    p(
      pick([
        `I asked ${other} which of these people I was. “Tell it again tomorrow,” came the answer, “and leave out the person you think you are.”`,
        `No answer was required of us that day. When we came back to ${site} in the morning, ${other} had set ${gift} on each of our seats.`,
        `One listener went away repeating the old response, “${answer}” Only when the story reached ${place} again was that line made part of the tale.`,
        `At ${site} they still tell the tale backward, beginning with the last kindness or injury, until nobody can tell who owes whom.`,
      ]),
    );
  if (l.dense)
    l.quote(
      "Question set to beginners",
      `If you were to put ${vessel} into the hands of the listener, at which word would you let go?`,
    );
  return kind;
};

export const myth: Writer = (l) => {
  const {
    p,
    pick,
    vessel,
    invocation,
    sign,
    place,
    site,
    office,
    answer,
    secret,
    trace,
    hour,
  } = l;
  const power = "the " + invocation.toLowerCase();
  const object = vessel[0].toUpperCase() + vessel.slice(1);
  const [origin, beginning, remnant, titles] = pick([
    [
      "distance",
      "In the first age all things touched. The lip of the wolf rested against the flank of the lamb. No one could lift a hand to bless a child without moving the stars.",
      "That was the first space between things. Birds were made to cross it, and afterward prayers.",
      [
        "The width of a prayer",
        "Before anything was far away",
        "Why birds must fly",
        `How ${vessel} made room for the world`,
        `The ${invocation.toLowerCase()} parts the stars`,
        `The first distance, as told in ${place}`,
        `${object} between wolf and lamb`,
      ],
    ],
    [
      "sleep",
      "In the beginning the eye stayed open. The dead went on seeing the faces bent over them and the living could find no privacy for grief.",
      "Then the first lid came down like the soft wing of a moth. For the length of a dream the dead were alone.",
      [
        "The first eyelid",
        "Who closed the eyes of the dead?",
        "Before the dead could sleep",
        `How ${power} gave us sleep`,
        `The ${invocation.toLowerCase()} and the sleepless dead`,
        `Sleep comes to ${place}`,
        `Of ${vessel} and a moth’s wing`,
      ],
    ],
    [
      "echo",
      "The first word was so heavy that it fell where it was spoken. The plains were deep in the cries of women in labor. A man might break his toe against a curse.",
      "Speech grew light and flew up into the hills. Even now a mountain will sometimes drop a word at your feet.",
      [
        "When a word could break a bone",
        "Why the hills answer",
        "The weight of a curse",
        `How ${power} set speech free`,
        `The first echo in ${place}`,
        `${object} and the weight of words`,
        `Who taught the hills of ${place} to speak?`,
      ],
    ],
    [
      "tides",
      "The sea was still a tame thing then. It lay along the feet of the first woman and followed her from room to room like a blue dog.",
      "Twice each day the sea still comes up to the threshold, sniffs at the stone and goes away.",
      [
        "A blue dog",
        "When the sea lived indoors",
        "Why does the sea come back?",
        `The tides of ${place}`,
        `The ${invocation.toLowerCase()} and the tame sea`,
        `How ${vessel} taught the sea to leave`,
        `The first woman of ${place}`,
      ],
    ],
    [
      "night",
      "There were two suns, and each rose as the other set. The fruit grew fat and split and filled again. There was no hour in which a seed might be alone.",
      "One sun went down into the seed. To this day a shoot breaks the earth with its head bent under the light.",
      [
        "Where is the other sun?",
        "The seed that held the day",
        "Before the world grew dark",
        `Night falls on ${place}`,
        `How ${power} hid a sun`,
        `${object} and the two suns`,
        `The lost sun of ${place}`,
      ],
    ],
    [
      "forgetting",
      "In the youth of the world every child was born knowing all the days to come. The midwives caught them in silence. Nobody had the heart to begin.",
      "Now a thumb is drawn across the lips of each child before birth. The little valley above the mouth is all that remains of the road ahead.",
      [
        "What the newborn knew",
        "The valley above the mouth",
        "Why we forget tomorrow",
        `How ${power} spared the children`,
        `Of ${vessel} and the unborn`,
        `The silent midwives of ${place}`,
        `How the future was lost at ${place}`,
      ],
    ],
    [
      "shadows",
      "Nothing had a shadow. A tree could give fruit and timber but the traveler went on past it in the heat. All things were lonely in their exact outlines.",
      "A cool dark likeness slipped out from under each creature and lay down beside it. The traveler turned back.",
      [
        "The first shade",
        "Why a tree has a twin",
        "Where did the traveler rest?",
        `The ${invocation.toLowerCase()} doubles the world`,
        `How ${vessel} gave the tree a shadow`,
        `The second tree of ${place}`,
        `Shade comes to ${place}`,
      ],
    ],
  ] as const);
  l.meta.title = l.heading(titles);
  p(beginning);
  p(
    pick([
      `Far below the stones that were to be ${place} lived the one we call ${invocation}. All the work of creation had gone on overhead. Through a fault in the rock came the sound of a child asking for relief.`,
      `The oldest of the powers, ${invocation}, heard a weeping in the clay from which the walls of ${place} would be made. Bending low to listen, the immortal put an ear to the wet earth.`,
      `Only the youngest of the powers took pity. We call that one ${invocation} now. In those days the gods answered to the sound of a stone striking a stone.`,
    ]),
  );
  if (!l.short)
    p(
      pick([
        `Into the wound in the world the immortal fitted ${vessel}. It was the first thing ever made by hand. The print of the maker’s thumb was a little deeper than the sea.`,
        `For nine ages the immortal sat turning ${vessel}, wondering how much of perfection could be broken without bringing the whole bright fabric down.`,
        `From the ribs of the last star the immortal drew ${vessel} and held it up. The other powers scattered in fright. They had never seen a thing that could be held.`,
      ]),
    );
  if (l.long) l.quote(`The word of ${invocation}`, secret);
  p(
    pick([
      `Then, at ${hour}, ${sign}. ${remnant}`,
      `The first change was almost too small for the powers to see. Beneath the outstretched hand, ${sign}. ${remnant}`,
      `In the oldest song there is a long silence here. At the taking of the next breath, ${sign}. ${remnant}`,
    ]),
  );
  if (l.dense)
    l.verse(
      [
        `Sing of ${vessel} in the dust,`,
        "Sing of the great hand empty,",
        "Of the fingers closing on a world",
        "Already gone out of reach.",
      ],
      answer,
    );
  p(
    pick([
      `There is a place near ${site} where the change is still going on. ${trace} Those who go there at ${hour} are taught one thing. ${office}.`,
      `This is why the children of ${place} draw ${vessel} on the ground before they play at making worlds. ${trace}`,
      `Long afterward, when the first houses went up at ${site}, the builders uncovered ${vessel}. ${trace} We have kept the day ever since.`,
    ]),
  );
  return origin;
};

export const hagiography: Writer = (l) => {
  const {
    p,
    pick,
    other,
    place,
    trade,
    act,
    effect,
    gift,
    vessel,
    sign,
    trace,
    site,
    far,
    hour,
    office,
  } = l;
  const [title, vow, relic] = pick([
    [
      "Barefoot",
      "never to own more earth than could be carried on the soles of two feet",
      "a cake of dried mud bearing the whorl of a heel",
    ],
    [
      "Of the Open Door",
      "to receive whoever came after dark as a messenger from the hidden court",
      "a bronze latch polished smooth on both sides",
    ],
    [
      "The Slow",
      "to wait for the last person in every procession, however long the road",
      "a walking stick worn shorter than a child’s arm",
    ],
    [
      "Of the Spare Bowl",
      "to cook each day for one more mouth than the house contained",
      "a wooden spoon with the edge worn thin as paper",
    ],
    [
      "The Unbound",
      "to spend the price of each new garment on the release of a debtor",
      "a strip of cloth bearing the seals of six prisons",
    ],
    [
      "Of the Little Silence",
      "to keep silence for one breath after hearing any suffering named",
      "a bead of amber with a bubble of air at its center",
    ],
  ]);
  l.rubric(`The life of ${other} ${title}`, "person");
  p(
    pick([
      `Before the pilgrims wore the road down to the rock, ${other} earned a living as a ${trade} in ${place}. The neighbors remember a quick temper and a laugh that carried through walls.`,
      `The painted life begins with a star over ${place}. The sister of ${other} begins with a pair of sore hands. Both agree that the holy one was apprenticed to a ${trade} at eleven.`,
      `Those who knew ${other} in ${far} were the last to ask for a blessing. They remembered the child who ran away from a ${trade} with ${gift} and sold it for sweets.`,
    ]),
  );
  p(
    `At ${site} the young ${trade} made a vow ${vow}. ` +
      pick([
        "In the first year it was a delight. In the second it proved inconvenient. In the third it came very near to costing a life.",
        `The vow was heard by a dog and two women shelling peas. The women gave separate accounts of it at the inquiry in ${far}.`,
        `For seven winters ${other} kept that promise without a witness. Then at ${hour} the governor came in person to put it to the test.`,
      ]),
  );
  if (!l.short)
    p(
      pick([
        `A crowd had gathered round ${vessel}. Some called for a sign. ${other} asked for room to work, ${act} and sat down on the step. ${effect}`,
        `On the last day of the fast a child laid ${gift} beside ${vessel}. ${other} knelt to thank the child and stayed kneeling until the shadow of the wall had crossed the entire yard.`,
      ]),
    );
  p(
    `It was then that ${sign}. ${trace} ` +
      pick([
        `Of this marvel ${other} would say only that a ${trade} knows when to take a hand away.`,
        `In every painting made at ${place} the saint is facing the other way.`,
        `When the elders asked who had done it, ${other} pointed to the place where the poorest stood.`,
      ]),
  );
  if (l.long)
    l.quote(
      pick([
        "From the deposition of a neighbor",
        "The sister under oath",
        "A voice in the short life",
      ]),
      `I heard ${other} say, “${office}.” I have heard the same words every year since, sung by boys in white, and they have never sounded so ordinary or so kind.`,
    );
  if (l.dense)
    p(
      `The brethren of ${far} would have us believe that from this hour the blessed one lived on dew. The household accounts of ${place} show a steady purchase of cheese right up to the last illness. I find great comfort in the cheese.`,
    );
  p(
    pick([
      `They show ${relic} at ${site}. On the day of the vow it passes from hand to hand until it has the warmth of the living ${other}.`,
      `Of all that was left at the death of ${other} only ${relic} escaped the dealers. Sick people sleep beside it and dream of an unfinished day’s work.`,
      `At ${far} they keep ${relic} in a case of hammered silver. The old people of ${place} still come to ${site} with empty hands.`,
    ]),
  );
  return title;
};
