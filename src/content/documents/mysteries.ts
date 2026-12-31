// A mystery is a cluster of related readings. The sign is a past-tense clause,
// the office an imperative, and the answer a line which can be sung on its own.
export interface Mystery {
  name: string;
  vessel: string;
  invocation: string;
  sign: string;
  office: string;
  answer: string;
  secret: string;
  trace: string;
  gloss: string;
}

export const mysteries = [
  {
    name: "The Lower Sea",
    vessel: "the well rope",
    invocation: "Bride beneath the cistern",
    sign: "a white tide climbed the rope and flowered in the hands of the drawers",
    office: "Lower an empty cradle till the running water rocks it",
    answer: "Deep under thirst the sea is full.",
    secret:
      "Every spring is a wound in the roof of the sea. The salt in us remembers which way to fall.",
    trace: "Little shells grew in the knots and opened when it rained.",
    gloss: "The divers sing “bride” here. On shore we are taught “widow”.",
  },
  {
    name: "The Honey of Exile",
    vessel: "the honeycomb",
    invocation: "Keeper of the unbuilt hive",
    sign: "bees entered the mouths of the banished and came out heavy with saffron",
    office: "Touch the comb to the tongue of a stranger before asking a name",
    answer: "Sweet is the country we carry away.",
    secret:
      "The lost city has been rebuilt in the dark by six small feet at a time. Its streets taste of thyme.",
    trace:
      "In the wax, a street so narrow that only the shadow of a person could pass.",
    gloss:
      "I knew the turn by the dyers’ stairs. My father had his shop there.",
  },
  {
    name: "The Unlit Hour",
    vessel: "the clay lamp",
    invocation: "Darkness within the wick",
    sign: "the shadows of the sick rose from their beds and went about the work of the living",
    office: "Light the wick from its reflection in a bowl of oil",
    answer: "Let the dark have its hour of mercy.",
    secret:
      "At the heart of each flame there is room for one sleeper. There the fever spends itself on an image of the flesh.",
    trace:
      "At noon the shadow of a hand went on kneading long after the bread was in the fire.",
    gloss: "Here the nurses extinguish the lamp with milk.",
  },
  {
    name: "The Ninth Mouth",
    vessel: "the bronze bell",
    invocation: "Tongue in the hollow of heaven",
    sign: "the bell gave out the cry of each child born before dawn in the valley",
    office: "Bind the clapper with wool from the first shearing",
    answer: "We were heard before we had breath.",
    secret:
      "The unborn practice their weeping in bronze. The ninth sound is the little gasp a soul makes in choosing its mother.",
    trace:
      "Even the broken pieces rang when a woman in labor passed the tower.",
    gloss: "The midwife strikes the rim only eight times. Listen for the rest.",
  },
  {
    name: "The Orchard of Bone",
    vessel: "the ivory graft",
    invocation: "Gardener of the sleeping jaw",
    sign: "a pear tree blossomed out of the grave and every bloom held a small white tooth",
    office: "Bury a stone of fruit beneath the tongue of the beloved",
    answer: "Softly the root goes seeking its own.",
    secret:
      "What the mouth cannot finish saying goes down sweet into the soil. All winter the dead labor at the fruit.",
    trace:
      "The first pear had a bite taken out of it inside the unbroken skin.",
    gloss: "My grandmother would eat no fruit that ripened out of season.",
  },
  {
    name: "The Hem of Evening",
    vessel: "the purple veil",
    invocation: "Needle of the western light",
    sign: "the sun caught in the hem and for nine days the swallows hung still above the eaves",
    office:
      "Unpick one stitch and pass the loose thread through a wedding ring",
    answer: "Loose us a little, maker of days.",
    secret:
      "Time is the wrong side of the cloth. From the other side the long calamities look like single flowers.",
    trace: "Each evening thereafter one more swallow flew free.",
    gloss: "Some brides have a blue swallow sewn on the inner sleeve.",
  },
  {
    name: "The Weight of Pardon",
    vessel: "the basalt weight",
    invocation: "Light hand upon the balance",
    sign: "the stone rose from the pan until it hung by a single hair of the condemned man",
    office: "Set the stone against the breath of the injured party",
    answer: "Who shall lift what the air can bear?",
    secret:
      "Forgiveness travels upward with the heat of the body. The forgiven feel it last, as cold about the feet.",
    trace:
      "A hollow in the shape of the stone remained in the air above the scales.",
    gloss: "In the prison copy the hair belongs to the judge.",
  },
  {
    name: "The Feast of Salt",
    vessel: "the salt dish",
    invocation: "Guest at the place of no guest",
    sign: "the dead came in by the smell of bread and sat in the laps of their children",
    office: "Leave a space the width of a thumb between every two loaves",
    answer: "Make room, my heart, make room.",
    secret:
      "For one meal in the year our bodies are the bodies of those who fed us. Hence the hunger after the feast.",
    trace:
      "Tiny palms were pressed into the salt, even at tables where no child sat.",
    gloss: "A space also between the last loaf and the wall.",
  },
  {
    name: "The Borrowed Face",
    vessel: "the silver mirror",
    invocation: "Stranger behind the silver",
    sign: "each pilgrim saw in the glass the face of the person who most feared them",
    office: "Turn the silver to the wall until the breath on it dries",
    answer: "Look gently through my eyes.",
    secret:
      "A face is given on loan at birth. On the road back we must wear it inside out and endure its gaze.",
    trace:
      "For a month the barbers of the city shaved their customers by touch.",
    gloss: "The back of the mirror is inscribed with a second, smaller face.",
  },
  {
    name: "The Red Crossing",
    vessel: "the ferryman’s oar",
    invocation: "Pilot of the buried ford",
    sign: "the river parted lengthwise and showed the road by which the drowned walk home",
    office: "Draw the blade through dry dust from east to west",
    answer: "One shore is folded into the other.",
    secret:
      "There is only one bank. In the long bend of dying we lose sight of the house from which we set out.",
    trace:
      "Red mud appeared on the inside of doors that had been barred for years.",
    gloss: "The boatmen dispute the direction of the stroke.",
  },
  {
    name: "The Small Eclipse",
    vessel: "the copper coin",
    invocation: "Sun of the closed fist",
    sign: "a beggar covered the sun with a coin and the stars came out in the dishes of the rich",
    office: "Spend the last piece of copper before the day goes dark",
    answer: "How little it takes to hide the light.",
    secret:
      "The eye of heaven is exactly the size of the smallest wage. A hand can shut it for the whole world.",
    trace:
      "The image of the ruler wore away in a day. The circle of light around it remained.",
    gloss: "On this day even the blind are paid for keeping watch.",
  },
  {
    name: "The House of Snow",
    vessel: "the cedar key",
    invocation: "Winter in the lock",
    sign: "snow fell inside the sealed house and on each flake was written one of the names of fire",
    office: "Warm the key in the bend of an elbow before turning it",
    answer: "Hold what vanishes until it burns.",
    secret:
      "There is a cold so pure that the first fire still lives there, curled in sleep like a fox in its brush.",
    trace:
      "Below the door a thin line of poppies came up through the flagstones.",
    gloss: "Three of the names survive as watermarks in the lower leaf.",
  },
  {
    name: "The Rain Within",
    vessel: "the green pitcher",
    invocation: "Cloud enclosed in earth",
    sign: "a summer storm broke inside the pitcher and lightning showed the bones of the potter’s hands",
    office: "Drink once from the lip and pour the rest into the clay pit",
    answer: "Return the rain to its first shape.",
    secret:
      "Before the sky was raised it lay in the clay. The turn of the wheel recalls the first movement of the clouds.",
    trace:
      "Children held the shards to their ears to hear the weather of the coming year.",
    gloss: "A cracked vessel gives thunder a day too soon.",
  },
  {
    name: "The White Hunt",
    vessel: "the little horn",
    invocation: "Hind at the far edge of hearing",
    sign: "a white hind stepped out of the last note and led the hunters to their own sleeping bodies",
    office: "Sound the horn toward the heart of the wood and go home barefoot",
    answer: "The hunted knows the way.",
    secret:
      "In sleep the soul runs on four feet. The great mercy of sleep is the distance it gives us from the spear.",
    trace: "At sunrise a fine coat of velvet covered the points of the spears.",
    gloss: "At the word “barefoot” the youngest player leaves the circle.",
  },
  {
    name: "The Burial of Music",
    vessel: "the bone flute",
    invocation: "Wind of the seven openings",
    sign: "a song long forbidden rose through the paving wherever a bare heel struck it",
    office:
      "Stop the holes with clay and lay the flute beneath the dancing floor",
    answer: "The earth has taken up the air.",
    secret:
      "When the mouth is forbidden its prayer, the prayer descends joint by joint until the soles know every word.",
    trace:
      "In the dancers’ quarter the dust still rises in the measure of that tune.",
    gloss: "There are seven holes if the mouth of the player is counted.",
  },
  {
    name: "The Second Birth of Ink",
    vessel: "the reed pen",
    invocation: "Reader beneath the river skin",
    sign: "the letters slipped from the page like fry and gathered in the shallows to spawn",
    office:
      "Cut the reed under water and write the first line with the cut end bleeding",
    answer: "Let the living word escape us.",
    secret:
      "Script has a season of return. Thousands go up against the current to make one sentence at the spring.",
    trace:
      "From the gills of a fish the cook drew out the lost beginning of the book.",
    gloss: "Leave the first line blank in the months of high water.",
  },
] as const satisfies readonly Mystery[];

export type Vessel = (typeof mysteries)[number]["vessel"];

// The rival reading changes the evidence as well as the event. Only one
// account enters the main text. A second hand can preserve the other.
export const rivals: Record<
  Vessel,
  Pick<Mystery, "sign" | "trace" | "gloss">
> = {
  "the well rope": {
    sign: "the bucket came up full of stars at midday and spilled them on the stones",
    trace:
      "In the evening the sky was short by just the number the children had put in their pockets.",
    gloss: "I have seen the dark place in the sky over the well.",
  },
  "the honeycomb": {
    sign: "the exiles broke the comb and heard their lost neighbors calling to one another across the roofs",
    trace: "One cell held the sound of a spoon being laid down very softly.",
    gloss:
      "The oldest account ends with the spoon. It was laid down for a guest.",
  },
  "the clay lamp": {
    sign: "a little darkness burned on the wick and cast a shadow of light behind each of the sick",
    trace: "The wall kept the bright outlines even after three coats of lime.",
    gloss: "They whitewash the ward each spring. I have helped.",
  },
  "the bronze bell": {
    sign: "the tower bent to the window of a woman in labor and the bell waited there in silence",
    trace: "The child was born holding a length of bell rope in one fist.",
    gloss: "The tower still leans a little toward the poor quarter.",
  },
  "the ivory graft": {
    sign: "the whole orchard opened its white mouths and spoke with the voice of a man buried that morning",
    trace:
      "His widow sat up late among the trees correcting his account of their courtship.",
    gloss: "They were married in the season of fruit, after all.",
  },
  "the purple veil": {
    sign: "a seam opened in the evening and the people saw one another as they would be in old age",
    trace:
      "For a little while the children knew which among them would grow old together.",
    gloss: "One child saw a stretch of empty cloth. My sister was there.",
  },
  "the basalt weight": {
    sign: "the man under sentence breathed on the scales and the great stone split like a ripe fig",
    trace: "Inside the broken stone lay a second stone, warm and beating.",
    gloss: "The smaller stone is fed a drop of blood each year.",
  },
  "the salt dish": {
    sign: "at supper every grain of salt took the shape of a small seated person",
    trace:
      "A whole family remained at table on the cuff of a boy who had fallen asleep.",
    gloss: "No one in this house shakes out a cloth after dark.",
  },
  "the silver mirror": {
    sign: "every face vanished from the mirrors except the face of a woman who had never been loved",
    trace:
      "People came from the islands with little glasses wrapped in wool to show her the sea.",
    gloss: "I saw her smile once, in the polished back of a spoon.",
  },
  "the ferryman’s oar": {
    sign: "a single stroke of the oar brought the far bank up against the near one",
    trace:
      "For the length of a song the widowed held their spouses by the sleeve.",
    gloss: "At this crossing mourners are advised to wear loose clothes.",
  },
  "the copper coin": {
    sign: "the ruler’s head turned on every piece of money to face a single empty bowl",
    trace: "A blind girl found the bowl by following the noses with her thumb.",
    gloss: "The die was destroyed. There are still a few in circulation.",
  },
  "the cedar key": {
    sign: "the lock turned of itself and out of the winter house came a procession of small red foxes",
    trace: "Each print in the snow held a living coal until the thaw.",
    gloss:
      "In the hill villages children light their tapers from these tracks.",
  },
  "the green pitcher": {
    sign: "the clouds above the valley began to turn on a wheel as the potter lifted the lid",
    trace: "The rain fell in rings, leaving the very center of the valley dry.",
    gloss: "The center is the size of the maker’s thumb on a map.",
  },
  "the little horn": {
    sign: "the hounds lay down at the sound of the horn and dreamed the white hind into being",
    trace: "At every twitch of a sleeping paw the hind leapt higher.",
    gloss: "One hound is kept asleep in the sanctuary at all times.",
  },
  "the bone flute": {
    sign: "the bones of the listeners began to play the part forbidden to the flute",
    trace:
      "Old fractures rang a little flat. By these the soldiers knew each other in the dark.",
    gloss: "The injured take their places with the lower voices.",
  },
  "the reed pen": {
    sign: "the reader cast a net of hair and drew up a whole book shining and struggling in the mesh",
    trace: "The names died first. The verbs lived for days in a bowl of rain.",
    gloss: "Change the water at dawn or the tenses grow confused.",
  },
};
