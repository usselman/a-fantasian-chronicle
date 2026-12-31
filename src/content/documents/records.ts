import type { Writer } from "./leaf";

export const chronicle: Writer = (l) => {
  const {
    pick,
    p,
    place,
    far,
    ruler,
    trade,
    act,
    effect,
    sign,
    hour,
    other,
    site,
    trace,
    season,
    vessel,
  } = l;
  const [event, decree, reversal] = pick([
    [
      "breaking of the siege",
      "the gates were to stand open for the first time in eleven months",
      "the besiegers came in carrying their own sick and set them down beside ours",
    ],
    [
      "count of houses",
      "each inhabited house was to show a light in the street at noon",
      "a light was seen in every ruin of the burned quarter",
    ],
    [
      "lifting of the levy",
      "a tenth of all the barley was to be returned to the families that had sown it",
      "the old women brought out the grave cloths of the sowers and collected the grain in those",
    ],
    [
      "succession",
      "the younger child was to be carried round the walls and acclaimed",
      "the bearers came back with an empty chair and would give no account of the child",
    ],
    [
      "cutting of the canal",
      "the river was to be turned into the channel dug by the prisoners",
      "the water passed over the old burial ground and brought the coffins up like boats",
    ],
    [
      "return of the captives",
      "each house was to take back its own without payment",
      "the children born in captivity clung to the saddles of the departing guard",
    ],
    [
      "burning of the census",
      "every record of bondage was to be consumed in the public square",
      "the wind carried the burning leaves back through the windows of the houses named on them",
    ],
  ]);
  l.rubric(`${l.meta.date} · The ${event}`, "date");
  p(
    pick([
      `At the beginning of ${season} a rider from ${far} brought the seal of ${ruler} to ${place}. By order of the crown ${decree}.`,
      `In that year ${ruler} came down to ${place} with forty horsemen and a litter covered in felt. From behind the curtain a clerk read the order that ${decree}.`,
      `What follows is missing from the annals of ${far}. On the second day of ${season} the heralds of ${ruler} proclaimed that ${decree}.`,
    ]),
  );
  if (!l.short)
    p(
      pick([
        `The herald at ${site} read the decree three times. On the last reading he faltered and a ${trade} in the crowd supplied the words from memory. This gave rise to the charge that the order had been known for weeks.`,
        `The elders sent ${other} to ask for a delay of one day. The journey took six. We know this from the notches on the stick presented for payment at ${site}.`,
        `To cover the expense the treasurer proposed the sale of ${vessel}. By midday a crowd had gathered at ${site} bringing rings and buckles to ransom it.`,
      ]),
    );
  p(
    pick([
      `At ${hour}, while the guard changed at ${site}, ${reversal}. In the confusion that followed, ${sign}.`,
      `By the testimony of ${other}, ${sign}. Before the noise of it had died away, ${reversal}. The court annals reverse the order of these events.`,
    ]),
  );
  if (l.long) {
    l.quote(
      `The ${trade} of ${place}, examined at ${site}`,
      `I was there. I ${act}. ${effect} Write down that I did this of my own will. I have children in ${far} and you have their names.`,
    );
    p(
      pick([
        `On the third day the inquiry was suspended. The examiners of ${ruler} were seen crossing the ford in the gray of dawn with their writing cases held above their heads.`,
        `The court refused to enter these words under oath. They survive on the back of the list of payments for feeding the horses of ${ruler}.`,
      ]),
    );
  }
  if (l.dense)
    l.list(
      [
        `To the keeper of ${vessel}, two measures of oil for the night watch.`,
        `To the runners between ${place} and ${far}, twelve pairs of soles.`,
        `To ${other} for silence, a house facing away from the square.`,
      ],
      "source",
      false,
    );
  p(
    pick([
      `In ${place} the year is reckoned from that hour. ${trace} When the new dies came from ${far} the moneyers struck the old date on the reverse.`,
      `At the close of ${season} the name of ${ruler} was cut away from the stone at ${site}. ${trace} No one was paid to do the cutting.`,
      `Only one entry follows in the register of ${place}. ${trace} Below it the clerk has ruled a space for the rest of the reign.`,
    ]),
  );
  return event;
};

export const law: Writer = (l) => {
  const {
    pick,
    p,
    place,
    far,
    site,
    hour,
    other,
    sign,
    vessel,
    office,
    trade,
    gift,
    answer,
  } = l;
  const [caseName, rule, exception, judgment] = pick([
    [
      "Borrowing",
      "No pledge shall be taken from a borrower who comes barefoot.",
      "If shoes are found hidden by the door, let the keeper put them on the borrower and ask again.",
      "The shoes belonged to the keeper. Both were ordered to walk home barefoot.",
    ],
    [
      "Inheritance",
      "A keeper may leave the office to a child only with the child’s spoken consent.",
      "Where the child has yet to speak, maintain the house at the expense of the elders until the first refusal.",
      "The first word of the child was “again.” The judges ordered the question repeated every spring.",
    ],
    [
      "False witness",
      "A person who saw only the reflection shall stand behind the person who saw the thing itself.",
      "Where the two accounts differ, set a mirror between the speakers and take their words a second time.",
      "Both witnesses pointed to the same image in the glass. The bench admitted a single testimony.",
    ],
    [
      "Sanctuary",
      "A fugitive who touches the threshold is for one night a guest of the inner house.",
      "Where a pursuer holds the other end of the fugitive’s garment, cut the cloth. Do not cut the hand.",
      "The two came wrapped in a single cloak against the cold. Both were given shelter.",
    ],
    [
      "Damage",
      "The cost of a break shall be borne by the hand that let go too soon.",
      "If two hands released their burden together, give each a piece to keep until they agree on a price.",
      "The pieces fitted so well that the bench could find no place to insert the point of a knife. No payment was taken.",
    ],
    [
      "Silence",
      "A person bound to silence may answer by moving a small stone across the floor.",
      "Where the floor slopes, question the witness uphill and downhill in turn.",
      "The stone rolled back each time. The judges ordered the floor tried in place of the witness.",
    ],
  ]);
  l.rubric(`${caseName} · Statutes of ${place}`, "prescription");
  p(
    pick([
      `Since the day when ${sign}, the following provisions shall have force within a morning’s walk of ${site}, including the road to ${far} as far as the dividing stone.`,
      `Concerning ${vessel} and those admitted to its keeping. The elders sitting at ${site} have heard how ${sign}. Let the older custom yield to the following articles.`,
    ]),
  );
  l.list(
    [
      rule,
      exception,
      pick([
        `Let no fee be collected at ${site} before both parties have eaten at one table.`,
        `Enter the names in wax. At ${hour} smooth the tablet in the sight of those named.`,
        `No servant of the keeper may sit upon the bench, even in the absence of a judge.`,
      ]),
      ...(!l.short
        ? [
            `After judgment the elder shall pronounce the lesser command. “${office}.” The younger shall carry ${vessel} out among the people.`,
          ]
        : []),
    ],
    "prescription",
  );
  if (l.long) {
    l.rubric(`The cause heard at ${hour}`, "person");
    l.quote(
      `${other}, a ${trade} of ${far}`,
      `I came here carrying ${gift}, which is all the surety I can offer. Let the judges at ${place} hear me as they would hear the keeper of ${vessel}.`,
    );
  }
  p(
    pick([
      `In the first case brought at ${site} the bench was divided until the youngest member asked to see the parties. ${judgment}`,
      `The judgment preserved in the house of ${other} is the one followed at ${far}. ${judgment}`,
      `At ${place} the last article is recited together with the decision given after a whole day of silence. ${judgment}`,
    ]),
  );
  if (l.dense)
    l.quote(
      "Dissent entered on the reverse",
      `If the rule were just it could be sung by either party on the way home. I walked with the losing party to ${site}. Only the hired singers knew the words.`,
    );
  if (!l.short)
    p(
      `Let the record remain unsealed until ${hour}. Whoever objects shall come with clean hands and speak the old response, “${answer}” At those words the case shall be opened once more.`,
    );
  return caseName;
};

export const calendar: Writer = (l) => {
  const {
    pick,
    p,
    name,
    vessel,
    office,
    site,
    hour,
    season,
    place,
    sign,
    trade,
    act,
    effect,
    trace,
    answer,
    gift,
  } = l;
  const [cycle, count, first, last] = pick([
    [
      "The waning moon",
      "nights",
      "Pour out a finger of oil each night as the moon grows thin.",
      "Hide the empty jar until the moon has a rim again.",
    ],
    [
      "The passage of cranes",
      "mornings",
      "Count the birds in the shorter arm of the flight.",
      "The last bird goes uncounted, being the guide of the dead.",
    ],
    [
      "The long fast",
      "days",
      "Tie a knot in the girdle at the smell of cooking.",
      "Untie the knots over the first common meal.",
    ],
    [
      "The rising water",
      "watches",
      "Mark the height of the river with a red thread on the post.",
      "Bury the thread where the highest water stood.",
    ],
    [
      "The ripening",
      "days",
      "Turn the fruit so the pale cheek faces the sun.",
      "Leave the sweetest fruit within reach of a child.",
    ],
    [
      "The winter fires",
      "nights",
      "Carry a coal from house to house in a hollow stone.",
      "With the last coal kindle the fire of the bathhouse.",
    ],
  ]);
  l.rubric(`${cycle} · ${name}`, "feast");
  p(
    `In ${place} begin the count of ${count} at ${hour}, on the first clear day after ${season}. ` +
      pick([
        `This is the observance kept since the year when ${sign}.`,
        `Should the sky remain hidden, take the word of the ${trade} at ${site}, who alone keeps the count by touch.`,
      ]),
  );
  l.list(
    [
      `First. ${first} At ${site} leave ${gift} for the poor.`,
      `Second. Wash the hands of the ${trade} before bringing out ${vessel}. All hired labor ceases at the washing.`,
      `Third. ${office}. The children keep watch in pairs until ${hour}.`,
    ],
    "ritual-action",
    false,
  );
  if (!l.short) {
    l.rubric(
      pick([
        "The night between numbers",
        "The unreckoned interval",
        "Here the red thread crosses the page",
      ]),
      "date",
    );
    l.verse(
      [
        `Who has seen ${vessel} pass?`,
        `The ${trade} has seen it pass.`,
        "Who will hold the hour open?",
        "We who were born between days.",
      ],
      answer,
    );
  }
  if (l.long)
    p(
      `In the year of the double moon the ${trade} of ${place} ${act}. ${effect} For this reason a second vigil is allowed at ${site} whenever the moon appears in water before it is seen in the sky.`,
    );
  if (l.dense)
    l.list(
      [
        `For the house in mourning, a silent walk before ${hour}.`,
        `For travelers, a single knot in the hem in place of the whole count of ${count}.`,
        "For the sick, the shadow of a visitor across the bed.",
      ],
      "prescription",
      false,
    );
  p(
    pick([
      `Fourth and last. ${last} At ${hour} carry ${vessel} back by a different road. Children born along that road shall bear the name of the feast.`,
      `Fourth. ${last} The singers go home separately. In ${place} the youngest stays behind to recite what happened afterward. ${trace}`,
    ]),
  );
  return cycle;
};

export const bestiary: Writer = (l) => {
  const {
    pick,
    p,
    place,
    far,
    site,
    hour,
    season,
    trade,
    other,
    vessel,
    gift,
    sign,
    trace,
    secret,
  } = l;
  const [beast, form, habit, caution, doctrine] = pick([
    [
      "vesper moth",
      "four wings dusted with the blue of old bruises",
      "settles on the eyes of sleepers and quivers when they dream",
      "A touch rubs away the pattern of a whole night.",
      "the soul is a thing too finely powdered to hold",
    ],
    [
      "glass fox",
      "bones visible through the winter pelt",
      "buries its shadow in a second den before going out to hunt",
      "Track it by the red pulse in the hollow of the throat.",
      "the hidden life casts the longer shadow",
    ],
    [
      "marrow lark",
      "a bill curved inward like the hook of a thorn",
      "sings into the hollow bones of the dead until they whistle back",
      "It will follow anyone who answers out of tune.",
      "the body is the first instrument of praise",
    ],
    [
      "mantled snail",
      "a spiral house marked with rings of green copper",
      "takes one year to cross a threshold and a single night to return",
      "If lifted it will wait a lifetime for the missing inch of road.",
      "the return is already wound inside the journey",
    ],
    [
      "reed wolf",
      "a double row of little ears along the spine",
      "runs under the reeds in the direction of an unspoken wish",
      "Think only of stones when you hear it hunting.",
      "desire has a sound that the desiring cannot hear",
    ],
    [
      "ash carp",
      "scales black on one side and bright as tin on the other",
      "swims upright in the smoke above a funeral fire",
      "Catch it only in a net that has never touched water.",
      "even a flame has currents and a farther shore",
    ],
    [
      "letter spider",
      "eight feet of unequal length tipped with gold",
      "repairs the torn edges of books with a line of minute script",
      "Read from the knot outward or the sense will come undone.",
      "a wound in the book makes room for another scripture",
    ],
    [
      "orchard hart",
      "a crown of green wood still damp under the bark",
      "kneels to let small birds pick their fruit from its antlers",
      "Approach only when the birds are feeding.",
      "a living altar must be free to walk away",
    ],
    [
      "bridal serpent",
      "two pale heads sharing a single black tongue",
      "ties itself into a knot at the sound of a promise",
      "Unfasten nothing in its presence.",
      "an oath is one word spoken by two bodies",
    ],
    [
      "widow heron",
      "a train of long gray feathers wet even in drought",
      "fishes in the air above the place where a lake has dried",
      "Look at its feet to learn the depth of the vanished water.",
      "the body keeps the measure of what it has lost",
    ],
  ]);
  l.rubric(`Of the ${beast}`, "creature");
  p(
    pick([
      `Look for the ${beast} around ${site} at ${hour}. The young are easily mistaken for windblown leaves. A full-grown specimen has ${form}. In the season of its greatest hunger it ${habit}.`,
      `Between ${place} and ${far} there lives a creature with ${form}. The hunters call it the ${beast} on account of a habit best observed just after ${season}. It ${habit}.`,
      `Of the several creatures kept in the courts of ${place}, the ${beast} is the least willing to be seen. It has ${form}. Left entirely alone it ${habit}.`,
    ]),
  );
  if (!l.short)
    l.list(
      [
        `For bait, ${gift} laid in the open at ${hour}.`,
        caution,
        `To release it, cover ${vessel} and walk backward until you can no longer see your feet.`,
      ],
      "habitat",
      false,
    );
  p(
    pick([
      `It first entered the sacred histories on the day when ${sign}. A ${trade} at ${site} saw the ${beast} beside ${vessel} just before the marvel. ${trace}`,
      `In ${place} the ${beast} is painted at the foot of ${vessel}. When I asked the ${trade} who painted it why it was there, I was told how ${sign}. ${trace}`,
    ]),
  );
  if (l.long)
    l.quote(
      `${other}, keeper of the enclosure`,
      pick([
        `I watched for nine nights at ${site}. The creature came on the tenth, when I had given up and was eating my bread. I have since caught three by the same means.`,
        `In ${far} they say it cannot be kept alive in a closed room. I have seen it in a sealed jar. I have seen it look out at me with the color of my own eyes.`,
      ]),
    );
  if (l.dense) l.quote("A different school reads the figure thus", secret);
  p(
    pick([
      `From the ${beast} the solitary readers of ${far} learn that ${doctrine}. Accordingly they keep the likeness of the creature inside the lid of every reliquary.`,
      `Let the novice at ${site} draw it once from life and once from memory. Between the two drawings write in gold that ${doctrine}.`,
      `An elder of ${place} drew this lesson from the ${beast}, that ${doctrine}. The hunters, when asked, went on mending their nets.`,
    ]),
  );
  return beast;
};

export const genealogy: Writer = (l) => {
  const {
    pick,
    p,
    named,
    genealogy,
    site,
    place,
    far,
    self,
    hour,
    trade,
    gift,
    act,
    effect,
    sign,
    vessel,
    trace,
    office,
  } = l;
  const [a, b, c, d] = named;
  const [line, inheritance, breakage, heir] = pick([
    [
      "of the blue nail",
      "a blue mark under the nail of the left thumb",
      "the mark appeared on the hand of a foundling",
      "the one who could show the mark",
    ],
    [
      "of the song",
      "the right to sing the last note of the vigil",
      "the eldest child was born without a voice",
      "the pupil who could sustain the note until dawn",
    ],
    [
      "of the two hearths",
      "a coal carried alive from the house of the first keeper",
      "the house burned and its coals were shared among the neighbors",
      "each hearth to which the fire had gone",
    ],
    [
      "of the bitter spring",
      "the right to draw the first water of the year",
      "the spring rose on the far side of the boundary",
      "the household nearest the new source",
    ],
    [
      "of the sealed room",
      "a room which no heir might enter while the parent lived",
      "the roof fell in and everyone could see the room from the hill",
      "the one child who had shut both eyes",
    ],
    [
      "of the double name",
      "a second name whispered only at death",
      "the eldest died suddenly in the marketplace",
      "the stranger who had bent down to listen",
    ],
  ]);
  l.rubric(`The house ${line}`, "person");
  p(
    `From ${a} of ${place} came ${b}, and from ${b} came ${c}, the first of this blood to settle by ${site}. ` +
      pick([
        `Through these three passed ${inheritance}. The list at ${far} begins one generation later.`,
        `What they handed down was ${inheritance}. Their names are cut one below the other on the back of ${vessel}.`,
      ]),
  );
  genealogy([a, b, c]);
  p(
    pick([
      `In the time of ${c}, ${sign}. ${trace} In that same year ${breakage}. The line in the roll turns sideways here.`,
      `While ${c} was away at ${far}, ${breakage}. On the night of the return, at ${hour}, ${sign}. The family dates its division from that night.`,
    ]),
  );
  if (!l.short) {
    l.quote(
      `The testament of ${c}`,
      `I leave ${vessel} to ${heir}. Let ${d} witness my hand and let no one add the word “eldest” after my death.`,
    );
    if (l.chance(0.4)) l.gap();
  }
  if (l.long)
    p(
      `At ${site} a ${trade} called ${d} contested the succession. In the presence of the three oldest women of ${place}, ${d} ${act}. ${effect} The women allowed a second branch to be drawn in green.`,
    );
  genealogy([c, d, self]);
  if (l.dense)
    l.quote(
      `Words learned by ${d} at ${hour}`,
      `${office}. These words were my portion. My brothers were given ${gift} apiece and sent away to ${far}.`,
    );
  p(
    pick([
      `After ${c} the roll gives ${d}, and after ${d} it gives me, ${self}. I know the names of both my parents. Neither name occurs among those I have written here.`,
      `I, ${self}, enter myself below ${d} by right of service. I carried ${vessel} all the way from ${far} and it was still warm when we arrived.`,
      `Below ${d} is written ${self} in wet black ink. I am ${self}. Until I turned this leaf I had no knowledge of my adoption into the house ${line}.`,
    ]),
  );
  return line;
};
