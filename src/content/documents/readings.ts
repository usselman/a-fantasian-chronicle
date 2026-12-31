import type { Writer } from "./leaf";

export const saying: Writer = (l) => {
  const {
    p,
    quote,
    pick,
    answer,
    sign,
    trade,
    vessel,
    place,
    other,
    far,
    self,
    site,
    office,
    gift,
    hour,
    named,
  } = l;
  const [voice, question, action, reply] = pick([
    [
      "child",
      "Where does a prayer go when the mouth is shut?",
      "put a warm hand over the child’s mouth and began to hum",
      "Tell me where you feel the song.",
    ],
    [
      "prisoner",
      "Must one be free before one can forgive?",
      "passed a piece of thread through the bars and held on to one end",
      "Pull gently. Which of us is bound?",
    ],
    [
      "merchant",
      "What part of my wealth may I take with me?",
      "asked the merchant to open both hands and blow on them",
      "All that is warm now and will be cold in a moment.",
    ],
    [
      "mourner",
      "When shall I cease to hear the voice of the dead?",
      "led the mourner to the hearing stone above the valley",
      "Call once. Let the valley decide how often to answer.",
    ],
    [
      "student",
      "How shall I know the end of the teaching?",
      "put the last page of the book into the stove",
      "By the time the kettle sings you will know what you remember.",
    ],
    [
      "soldier",
      "Which of us has the greater courage?",
      "asked the soldier for the name of the first person struck down in battle",
      "Begin again, and this time let your lips tremble.",
    ],
    [
      "singer",
      "What is the name that may be spoken only once?",
      "bent close enough to touch the singer’s cheek",
      "The name you will call me by if the room catches fire.",
    ],
  ]);
  p(
    pick([
      `I, ${self}, heard this from ${other} on the road to ${far}. We had stopped at ${site} to tighten a strap. A ${voice} there had been following the teacher for three days with a question.`,
      `The ${trade} of ${place} handed down the words to ${other}, who spoke them to me at ${hour}. In that telling a ${voice} came to the teacher carrying ${vessel}.`,
      `From ${named[2]} to ${other}, from ${other} to me, and from me to you who sit beside ${vessel}. In the beginning it was a ${voice} who put the question.`,
    ]),
  );
  quote(`The ${voice}`, question);
  if (!l.short)
    p(
      pick([
        `The disciples began at once to recite the passage in which ${sign}. The teacher waited for the last of them to finish and asked the ${voice} to come nearer.`,
        `Someone at ${site} called out the old answer, “${answer}” The teacher smiled and asked whether the ${voice} had walked all that way to hear a line known to every child in ${place}.`,
        `For a long time there was only the sound of the ${trade} at work. The ${voice} offered ${gift} for an answer and the teacher quietly put it aside.`,
      ]),
    );
  p(
    `Then the teacher ${action}. In the copy kept at ${far} the saying ends with the gesture.`,
  );
  quote(
    pick([
      `As ${other} heard it`,
      `The longer reading of ${place}`,
      "Words added by the school at the ford",
    ]),
    reply,
  );
  if (l.long) {
    quote(
      `The objection of ${named[2]}`,
      `What becomes then of the command, “${office}”? I learned it at my mother’s knee and have lived by it longer than any of you.`,
    );
    p(
      `At ${hour} we took the question back to ${site}. The ${trade} was there with two apprentices. We found them acting out the whole encounter without a word, changing places each time.`,
    );
  }
  if (l.dense)
    l.verse(
      [
        "What the ear took, the road took.",
        "What the road left, the foot learned.",
        `What the foot learned, ${place} sings.`,
      ],
      answer,
    );
  p(
    pick([
      `When I repeated this to ${other} I was made to give back ${gift} and tell it again with empty hands.`,
      `I have kept the pause as I received it from ${other}. In ${place} they count seven beats before they let the ${voice} go.`,
      `Among the young of ${far} the reply is now a question. They put it to their teachers on the day they leave.`,
    ]),
  );
  return voice;
};

export const commentary: Writer = (l) => {
  const {
    p,
    pick,
    quote,
    signLine,
    office,
    secret,
    other,
    place,
    far,
    answer,
    vessel,
    site,
    hour,
    trace,
    world,
  } = l;
  const [reading, problem, consequence] = pick([
    [
      "the missing hand",
      "The subject of the verb is supplied in a younger hand. Under it I can make out the end of a royal name and a little of the gilding.",
      "If we restore the name, only a person of that house may perform the rite. If we admit the addition, the first reader to draw breath there becomes the subject.",
    ],
    [
      "the tense",
      "A single stroke under the last syllable carries the whole event into the future. It is the color of the original ink and lies across a much later tear.",
      "Thus one village keeps a feast of remembrance while the next sits up all night waiting for the thing to happen.",
    ],
    [
      "the number",
      "Above the verb there are two points. The island hand uses these for a pair acting together. The school of the hills uses them for a single act done twice.",
      "One reading requires a companion and the other a return. Those who have made the journey alone will understand the cost of a dot.",
    ],
    [
      "the breath",
      "A red hook divides the line. In a song it allows the singer breath. In a deposition it announces the entry of a second witness.",
      "We must either pause in the middle of a miracle or allow that the person who saw the end never saw the beginning.",
    ],
    [
      "the reversed leaf",
      "The binding holes are on the outer edge. Read the leaf from the other side and the command precedes the sign.",
      "It matters whether the people obeyed in gratitude or whether obedience brought about the marvel.",
    ],
    [
      "the erased negative",
      "In slant light a short stroke appears before the verb. The old hand negates in precisely this way. So too does a beetle entering the page edgewise.",
      "An insect could have forbidden the central act of our worship. I have examined the rest of the volume for its passage.",
    ],
  ]);
  quote(`${world.manuscripts[0].displayName}`, signLine);
  p(
    `${problem} ` +
      pick([
        `I examined the leaf at ${hour}, when the ink stands up from the skin like the ridges on a thumb.`,
        `The first to remark on it was ${other}, reading aloud to the children at ${site}.`,
        `Both copies at ${far} give the same difficulty, down to the little pool of ink at the turn of the reed.`,
      ]),
  );
  if (!l.short) {
    quote(
      pick([
        `The rule as sung at ${place}`,
        `${world.manuscripts[1].displayName}`,
        "The rubric in vermilion",
      ]),
      office + ".",
    );
    p(
      pick([
        `Here ${other} lays a finger across the disputed place and reads the two lines in a single breath. ${consequence}`,
        `The readers of ${far} appeal to the practice of the oldest house at ${site}. I think the practice itself arose from the difficulty. ${consequence}`,
        `At ${place} the reader must look up from the page and touch ${vessel} before continuing. Consider what is being settled by that movement. ${consequence}`,
      ]),
    );
  }
  if (l.long) {
    quote(`The inner gloss of ${far}`, secret);
    p(
      pick([
        `Observe the change of scale. What could be held in the hands of one attendant now requires a whole world to contain it. ${other} puts this passage among the instructions for the dying.`,
        `In ${place} these words are written in a circle around a hole in the skin. They can be entered at either sentence. The reader who starts at the top of the page has already made a choice.`,
        `I once asked ${other} to read the gloss with ${vessel} in view and again with the thing covered. Each time a different word bore the weight. A cloth is a very powerful instrument of criticism.`,
        `The old singers of ${place} give this part to whoever has come farthest. A stranger reading from the page will say the very thing a person born at ${site} must never utter aloud.`,
        `Why is the explanation more difficult than the verse? At ${site} they keep the two on separate leaves. One is given to a novice on arriving, the other on asking to leave.`,
      ]),
    );
  }
  if (l.dense) l.quote("On the scraped side, legible by lamplight", trace);
  p(
    pick([
      `I leave the reading open. At ${site} I once heard a child come to this place, falter, and supply the whole response from memory. “${answer}” No older witness has given me so much trouble.`,
      `One more witness remains. On the underside of ${vessel} someone has cut the line “${answer}” The letters run from right to left. They were intended to be read in the palm.`,
      `In the end I have followed ${other} as far as the disputed word. There I have left room for the width of a finger. Let the reader at ${place} decide what to cover.`,
    ]),
  );
  return reading;
};

export const prophecy: Writer = (l) => {
  const {
    p,
    pick,
    place,
    far,
    ruler,
    hour,
    season,
    site,
    sign,
    vessel,
    office,
    answer,
    trace,
    invocation,
    trade,
  } = l;
  const [omen, warning, fulfillment] = pick([
    [
      "split shadow",
      "When the noon shadow forks, take the road between its branches.",
      "Two roads of darkness will lie down at your feet. A third will open in the dust.",
    ],
    [
      "empty nest",
      "When the swifts carry their nests away whole, sleep outside the walls.",
      "Over your roof a black wing will labor under the weight of a house.",
    ],
    [
      "red hail",
      "When hail stains the linen red, leave the finest cloth upon the line.",
      "The poorest will walk under canopies of scarlet and the great shall go bareheaded.",
    ],
    [
      "silent coins",
      "When a handful of silver makes no sound on the stone, open the storehouses.",
      "The hungry will hear wheat moving through the granaries like an army in tall grass.",
    ],
    [
      "inland fleet",
      "When sails are seen among the olive trees, set your tables on the hill.",
      "At your door the sea will lay down all the things you have thrown into it.",
    ],
    [
      "smoking milk",
      "When smoke comes from the breast of the nursing mother, carry the children to the high fields.",
      "The mouths of the infants shall give out a cry that brings the shepherds from the stars.",
    ],
  ]);
  l.rubric(
    pick([
      `The burden of ${place}`,
      `Against the house of ${ruler}`,
      `Heard at ${site} before ${season}`,
    ]),
    "omen",
  );
  p(
    pick([
      `In ${place} you have made a song of the day when ${sign}. You teach the children to clap at the end of it. Listen now for what comes after the clapping.`,
      `I was sent to ${site} at ${hour} and my mouth was filled with grit. Grain by grain I spat out the words of the one called ${invocation}. Hear them, ${place}.`,
      `You who sleep behind the gates of ${far}, who have bought ${vessel} with the wages of the poor, come to the wall. There is still time to hear what the wind says.`,
    ]),
  );
  l.verse(
    [
      warning,
      `Tell the ${trade} to leave the work unfinished.`,
      `Let no one say, “I will wait for ${season}.”`,
    ],
    answer,
  );
  if (!l.short)
    l.verse(
      pick([
        [
          `I will go before you into ${place}.`,
          "I will loosen the nail in the lintel.",
          "I will draw out the nail from the foot of the prisoner.",
          "With these two I will fasten the heavens apart.",
        ],
        [
          `O ${ruler}, hide your face in your sleeve.`,
          "The dust has learned the shapes of your seals.",
          "The little whirlwinds in the market",
          "Are signing away your kingdom.",
        ],
        [
          `Go down to ${site} with a full vessel.`,
          "Call each of the thirsty by name.",
          "The last will be the first you turned away.",
          "See that there is water left for that one.",
        ],
      ]),
    );
  if (l.long) {
    l.quote(
      "A voice from behind the speaker",
      `What of ${vessel}? What of the oath we swore at ${site} when we were too young to understand the answer?`,
    );
    p(
      `This much shall be left of the oath when the witnesses have blown away like the husks of barley. ${office}. Do it at ${hour}, when no one will see to praise you.`,
    );
  }
  if (l.dense)
    l.verse(
      [
        "Once for the hand that wrote the sentence,",
        "Twice for the hand that carried it out,",
        "Three times for the hand that lay still",
        "On the warm knee under the table.",
      ],
      answer,
    );
  l.verse([
    fulfillment,
    pick([
      `And who shall stand at ${site} and say,`,
      `And what mouth shall dare to say in ${place},`,
      `And will you still have breath to say, ${ruler},`,
    ]) + " “We had no sign?”",
  ]);
  if (l.chance(0.45))
    p(
      `The watch at ${far} set down these words in the past tense. ${trace} Of the day and the year they left no record.`,
    );
  return omen;
};
