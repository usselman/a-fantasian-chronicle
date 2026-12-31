import type { Writer } from "./leaf";

export const dream: Writer = (l) => {
  const {
    p,
    pick,
    place,
    other,
    hour,
    vessel,
    sign,
    trace,
    site,
    gift,
    answer,
    secret,
    far,
  } = l;
  const [movement, threshold, returnTo] = pick([
    [
      "seven rooms",
      `I had to cross the same room seven times to get to ${site}. Each time I went in, the woman sweeping was younger. At the sixth crossing she stood in a cradle and watched me with my mother’s eyes.`,
      "I tried the seventh door. A little dust came out under it, swept into the shape of my feet.",
    ],
    [
      "under the tongue",
      `There was a staircase under my tongue. I was afraid to swallow. Down the little porphyry steps went the whole population of ${place}, each bearing a light cupped in both hands.`,
      "I opened my mouth to call them back and a thousand lights went out.",
    ],
    [
      "the drowned tower",
      `Under ${site} I found a tower sinking point first into a lake. From the windows hung the wet hair of the women who had lived there when it was still above ground.`,
      "A woman let down her hair for me. I climbed until I broke the surface of the lake from above.",
    ],
    [
      "the borrowed body",
      `All night I was a house in ${far}. I felt the feet of my children on the roof, the hot nest of the starlings under my ribs. When a guest knocked I felt the blow between my teeth.`,
      "The guest turned to go. I followed as far as my foundations would allow.",
    ],
    [
      "a false awakening",
      `I woke to the smell of quinces and heard ${other} calling from the yard. I woke again and the fruit was green. The third time I woke the tree had only just been planted.`,
      "I went out and dug with both hands for the voice that had called me.",
    ],
    [
      "the procession",
      `At ${hour} I met my own funeral coming up from ${site}. The bearers asked me to take a corner. I was so light that the poles kept rising from our shoulders.`,
      "We let go. The bier went on alone above the roofs, turning a little in the wind.",
    ],
    [
      "inversion",
      `The road to ${far} was rolled up for the night. I slipped between two folds and there, flat against the sky, lay all the travelers who had ever lost their way.`,
      "I slid my nail along the fold. The road uncurled and flung me out into the morning.",
    ],
    [
      "the twin",
      `Somebody had made another ${place} out of blue paper. I leaned close enough to see myself leaning over a still smaller city. Below me a face looked up in alarm.`,
      "One tear went through the roofs of both cities. I saw the blue spreading through the beds.",
    ],
    [
      "a winter table",
      `At ${site} I saw a long table set for winter. A little snow was falling on each plate. Where I ought to have sat there was a boy blowing on his hands.`,
      "I pulled back my chair. The boy blew once more and my fingers turned warm.",
    ],
    [
      "the tenant",
      `In the dream I rented a room in the body of a great fish. Every morning I went to the red window and watched the streets of ${place} go by under water.`,
      "The fish turned on its side. All the furniture slid against the red window and the streets went dark.",
    ],
    [
      "the orchard of ears",
      `I came to an orchard outside ${far} where a human ear grew inside each fig. The fruit nearest the road was swollen with news. I went deeper in among the trees.`,
      "I broke open the smallest fig. From very far away I heard someone tell this dream.",
    ],
    [
      "the empty garment",
      `My coat had gone ahead of me to ${site}. It was speaking well on my behalf. At each graceful movement of the sleeves the judges leaned a little closer.`,
      "I put my arms into the sleeves. A look of disappointment passed from face to face along the bench.",
    ],
    [
      "the weighing",
      `In my sleep ${other} set my heart on a flat stone and took from it a succession of smaller hearts. Each beat faster than the one before it.`,
      "The last heart was beating so fast that it gave out one clear continuous note.",
    ],
    [
      "the seam",
      `At ${hour} a loose thread began to tickle my heel. When I pulled it, a line of houses fell in ${far}. I held very still for the rest of the afternoon.`,
      "A small bird landed on the thread. Far off I heard the walls go down like grain.",
    ],
    [
      "the nest",
      `I was carrying a nest between my horns. The eggs were almost translucent. Through the shell of one I could see ${place} with its little lamps still burning.`,
      "There was a thin crack of daylight down the side of the city. Something inside was tapping to be let out.",
    ],
    [
      "two moons",
      `On the road out of ${place} I saw a second moon being dragged over the hill by oxen. A man in a white cap walked beside it mopping the sweat from its face.`,
      "Toward morning the oxen stumbled. I saw the moon roll backward down the hill, gathering thistles.",
    ],
  ]);
  p(threshold);
  if (!l.short)
    p(
      pick([
        `I knew by the taste of my breath that I was very old. In the hollow where a tooth had been I found ${gift}. I held it out to ${other}, who drew away as if it were hot.`,
        `There was no sound except the slow tearing of cloth. Each time it stopped, I found myself a little nearer to ${vessel}. The distance seemed to be made of linen.`,
        `How well I remembered the law of that place. One could look straight at the sun there, but to look at ${vessel} one needed a basin of dark water and a steady hand.`,
        `At my elbow stood ${other} with ${gift}. I asked how long I had been gone. In answer I was shown a row of small graves, each with my birth date cut into the headstone.`,
      ]),
    );
  p(
    pick([
      `Someone turned ${vessel} a quarter turn. In the space between one beat of my heart and the next, ${sign}. I felt the whole weight of it in my left ear.`,
      `I was watching ${vessel}. I am certain of this because my eyes stayed there when I walked away. Through them I saw how ${sign}.`,
      `Out of ${vessel} came the smell of home. Then ${sign}. I had the terrible happiness of recognizing a thing I had prayed never to see again.`,
    ]),
  );
  if (l.long) {
    l.quote(
      pick([
        "A voice very close to my face",
        "Written on the inside of my eyelids",
        "My own voice, older",
      ]),
      secret,
    );
    p(
      pick([
        `Even in sleep I knew those words. I had seen them drying on the line behind our house in ${place}, pegged up beside the little shirts. I had run through them and come away striped with ink.`,
        `The last word went on sounding under ${site} after the rest had died. I saw it turn slowly in the air like a fish looking for a way through ice. I put out my finger to help it.`,
        `In ${place} even the stones know this. For a moment I understood. It was as simple as closing a hand. I did close my hand, and as the tips of the fingers touched the palm the knowledge passed into the nails.`,
        `Those were the very words I had come to ${far} to forget. I knelt and began rubbing them out with the heel of my palm. Beneath each letter was the same letter in a smaller hand.`,
        `There was a silence while ${other} translated for the animals. One by one they stood on their hind legs, faced the direction of ${place} and folded their forefeet like hands.`,
        `When the voice ceased I was holding ${vessel} by its shadow. I let go. The shadow stayed in my hand. It was a little cooler than the air and very much heavier.`,
        `There are no words for this in the language of ${place}. I have borrowed the speech of the dream. All morning I have had to think how to ask for bread.`,
      ]),
    );
  }
  if (l.dense)
    l.verse([
      "In sleep I had another sleep.",
      `In that sleep you said, “${answer}”`,
      "I have come up through both of them",
      "With the taste of the words still in my mouth.",
    ]);
  p(`${trace} ${returnTo}`);
  if (!l.short)
    p(
      pick([
        `In the morning I asked ${other} what I had said in my sleep. “You were quite still. It was ${vessel} that kept me awake.”`,
        `I woke at ${hour} with a deep crease across my palm. It fitted the edge of ${vessel} so exactly that I have kept the hand half closed ever since.`,
        `At dawn there was ${gift} on the pillow. I hid it under my tongue before anyone came in to hear the dream.`,
        `I am writing this at ${site}. I have been awake for three days. Whenever I close either eye I can still see ${vessel} with the other.`,
      ]),
    );
  return movement;
};

export const epistle: Writer = (l) => {
  const {
    p,
    pick,
    self,
    other,
    place,
    far,
    site,
    hour,
    season,
    vessel,
    gift,
    office,
    sign,
    trace,
    trade,
    answer,
  } = l;
  const [purpose, opening, bridge, petition, closing] = pick([
    [
      "concealment",
      `Hide ${vessel} before the men from ${far} arrive. They have the size of it on a string and a drawing of the underside. I was the one who gave them the string.`,
      "I gave them the measure before I knew what it could do.",
      "If they question you, let them hear the truth about me. I have already told it twice, differently each time. That should buy you till dark.",
      "Put this leaf in the oven with the morning bread. Eat well for both of us.",
    ],
    [
      "estrangement",
      "I began this letter with the word beloved and scraped it out. You will see the rough place. For the length of that word I had forgotten the last evening we spent together.",
      "This was the part I tried to tell you that evening.",
      `Come as far as ${site}. If you cannot bear to speak to me, walk ahead and I will follow at the old distance, two flagstones between us.`,
      "Where I scraped the page thin, hold it up to the light.",
    ],
    [
      "a death",
      `I have kept from you till now the manner of our father’s death. Since ${season} I have written it on four pieces of cloth and washed each one clean before it dried.`,
      "He was turning to tell me what he saw when his head came to rest on my shoulder. He died there.",
      "Send me the tunic you took away with you. I want to mend the split under the arm. It is a foolish thing to want, and all I seem able to do.",
      "I have sewn a little of his hair into the fold.",
    ],
    [
      "contraband",
      `The bearer will ask for a drink. Give her one and stand between her and the door while she unwinds the bandage. What I have sent you is smaller than the joint of a finger.`,
      "What she carries is the only piece of evidence I could keep out of their hands.",
      `Take it to the ${trade} by ${site} and use my name. Pay whatever is asked for a box without a hinge. Do the rest yourself.`,
      "The wound under the bandage is real. Please be gentle.",
    ],
    [
      "apostasy",
      `They have asked me to renounce the teaching before ${hour}. I had thought how bravely I would answer. When the reader came I found myself admiring the stitching on his cuffs.`,
      "That is the account I must deny tomorrow.",
      "Write out the words of denial in your own hand. Perhaps if they look like something you once taught me I shall be able to say them and live.",
      "Address your reply to the name I had as a child.",
    ],
    [
      "homecoming",
      `After all these years I find I can come home. The decree was read in ${place} yesterday. I sat down in the road when I heard it and missed the names that followed mine.`,
      "I hope the story will reach you before I do. It will explain why the road is open.",
      `Tell me if the little door still opens on ${site}. I would like to come in that way while the house is asleep and wake in my old corner.`,
      "Leave the bar up for me, even if you think I have lost my way.",
    ],
    [
      "unfinished vow",
      `Do you remember dividing the vow between us? I was to keep watch in ${place} and you were to speak for me if the hour came. I have given you the heavier part.`,
      "My watch ended at that instant. I am afraid yours has begun.",
      `Stand where we stood then. You must speak the words exactly once. Even if I call to you in my own voice from ${site}, do not begin again.`,
      "Your half of the broken seal still fits mine.",
    ],
    [
      "the apprentice",
      `Your pupil reached ${place} last night with ${gift} and a request to sleep on the floor of the shrine. I offered a bed. “I must be near the ground,” the child said.`,
      "The child is the only one who slept through it. I begin to understand what you have taught.",
      "Send me the first lesson, the one you would never give me when I was young. I will begin at the floor.",
      "Your pupil is teaching me to lie still.",
    ],
    [
      "a marriage",
      `Tonight I marry into the house that keeps ${vessel}. Nobody told me until I was dressed. I have had to borrow paper from the woman who fastened the little bells to my ankles.`,
      "What they call a wedding here is the renewal of that hour.",
      "Find out what happened to the last bride. They speak of her in the present tense, but they have let me wear her shoes.",
      "Listen for me when the dancing begins.",
    ],
    [
      "pilgrimage",
      `I have worn out the soles you stitched for me. I have slept under boats and in the sweet dust of granaries. Yesterday at ${hour} I reached the place we used to point to on the map.`,
      "I have come all this way and I still do not know whether to kneel.",
      `Go to ${site} for me. Set a heel in the hollow where we took leave of each other and tell me how deep it is now.`,
      "Every step of the way back I shall put my foot in that hollow.",
    ],
    [
      "a false relic",
      `Forgive me. The thing they are carrying through ${place} under a canopy of yellow silk is the one I made for you out of scraps in the workshop.`,
      "What am I to do with the knowledge that a thing I made in play has answered a prayer?",
      "Look in the bottom of your chest for the other half of the pattern. If you find it, make a second one. I must know.",
      "Keep the scrap with my thumbprint.",
    ],
    [
      "the last lesson",
      `My eyes have begun to fail. I can still see ${site} from my window, but I know the people crossing it now by the way they disturb the pigeons.`,
      "I would like that to be the last thing I see clearly.",
      "Come and take the books away. I have put a leaf of mint between the pages where your lesson ended. You will find it by the smell.",
      "Read to me once more before you go.",
    ],
    [
      "an amnesty",
      `They have struck your name from the list at ${site}. I stood there until the workman had finished and bought the little heap of dust for a copper.`,
      "In the commotion no one noticed me slip the dust into my sleeve.",
      "Send a scrap of cloth large enough to wrap what is left of your name. I shall give it back to you the day we meet.",
      "Until then I wear it against the skin.",
    ],
    [
      "birth",
      `Before ${hour} my daughter was born. I am writing with her tucked into the crook of my arm. Her hand opens and shuts on the air as if she had caught hold of a bell rope.`,
      "This was the first story she heard in the world.",
      "Tell me the name you would have given a daughter. I have until morning to whisper it into her ear before the old women come.",
      "She has caught my finger. I must stop.",
    ],
  ]);
  l.rubric(
    pick([
      `${self} to ${other}, by the road to ${far}`,
      `Into the hands of ${other} alone`,
      `From ${place}, for ${other}`,
      `${other}, my heart’s companion`,
    ]),
    "person",
  );
  p(opening);
  if (!l.short)
    p(
      pick([
        `You asked in your last letter what happened at ${site}. For a long time I thought you knew. I mistook your silence for kindness. This is as near as I can come to an account of it.`,
        `Do you remember promising me ${gift} if ever I came back? I looked for you among the people at ${site} before I remembered how far away you were.`,
        `I have borrowed a reed from the ${trade}. It catches at the paper when I try to make the first letter of your name. My hand goes straight enough over the difficult part.`,
        `I take up the page again at ${hour}. Our neighbors come in at all hours and sit watching my face. They expect some lasting change in it. You would laugh to see how I disappoint them.`,
        `Before I go on, turn the paper over. Do you see the little ridges made by the pen? That was where I stopped to listen. Even here in ${place} one can never be sure who is behind the screen.`,
        `I write from ${site}. The child reading over my shoulder says that my letters lean toward ${far} like trees on a windy hill. I told her who lives there and now she is satisfied.`,
        `There are two stories going about in ${place}. One is already painted on the wall at ${site}. The other I have kept for you. I wish you were here to put a hand over mine if I go too far.`,
      ]),
    );
  p(
    pick([
      `We had just brought out ${vessel} when ${sign}. ${trace} I can hear you asking if I saw this myself. I was close enough to touch it.`,
      `I swore on ${vessel} that I would tell nobody how ${sign}. There, I have broken it. ${trace}`,
      `Here in ${place} they say that ${sign}. I wish I had your gift for disbelief. Yesterday I went back for ${vessel}. ${trace}`,
    ]),
  );
  p(bridge);
  if (l.long) {
    if (l.chance(0.5)) l.quote("The line you underlined", answer);
    p(
      pick([
        `They have put the whole account to music for the little ones. I heard the tune at ${site} and had to lean against the wall. How quickly a thing done in terror becomes a game for two children with a length of string.`,
        `There was one detail I left out when the elders came. Under ${vessel} I found ${gift}, wrapped in the same piece of blue silk in which you sent me the winter money. I knew the crooked little birds along its edge.`,
        `You once wrote, “${office}.” I have unfolded the letter so often it has parted at the verb. How strange to carry the command in one pocket and the means of obedience in the other.`,
        `I tried to draw ${vessel} for you in the margin. You always said I could make a likeness of anything except a face. Tonight everything I draw comes out looking a little like you.`,
        `The ${trade} has been here again to ask what I remember. I told the story as far as ${hour}. After that I told it as you would have wished it to happen.`,
        `If you hear that I stood up in front of the whole of ${place} and said these things, do not believe it. I said them to one person. That seems to have been enough.`,
      ]),
    );
  }
  p(petition);
  if (l.dense)
    p(
      pick([
        `Forgive the change of ink. The ${trade} has gone home with the good black stuff. This brown I made from the rind of the last pomegranate on our tree. I ate the seeds standing over your letter.`,
        `A cart is leaving for ${far}. I have paid the driver for a reply as well. If words fail, make one mark for yes, two for no. For mercy’s sake do not send me another empty sheet.`,
      ]),
    );
  p(`${closing} ${self}.`);
  return purpose;
};
