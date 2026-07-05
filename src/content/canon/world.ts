import type { DocumentFamily, IllustrationFamily } from '../../generation/model';

export const families: DocumentFamily[] = [
  'chronicle',
  'transmitted-saying',
  'hymn',
  'lament',
  'myth',
  'prophecy',
  'law',
  'hagiography',
  'commentary',
  'epistle',
  'parable',
  'genealogy',
  'bestiary',
  'dream',
  'calendar'
];

export const illustrationFamilies: IllustrationFamily[] = [
  'icon',
  'ruler',
  'beast',
  'botanical',
  'city',
  'wheel',
  'chart',
  'seal',
  'initial',
  'creature',
  'object',
  'mosaic'
];

export const world = {
  manuscripts: ['Codex of the Saffron Gate', 'Blue Cistern Lectionary', 'Salt Road Fragments', 'Porphyry Court Register'],
  eras: ['Third Porphyry Peace', 'Drought of the Seven Wells', 'After the Banner Schism', 'Year of the Repaired Causeway'],
  regions: ['Avarun coast', 'Keshem desert marches', 'Teleric mountain houses', 'Orison islands', 'Mardukesh tax province'],
  cities: ['Veyr Kallum', 'Sarru-on-the-Salt', 'Thennic Gate', 'Oltarim Harbor', 'Haz Ilor', 'Mosaic Ford'],
  monasteries: ['House of Cedar Smoke', 'Kitchen of Saint Araveth', 'Monastery of the Two Cisterns', 'Red Wool Cloister'],
  traditions: ['Lamp-counting school', 'Ashen Covenant readers', 'Purple Archive jurists', 'Low Orchard singers', 'Frontier shrine keepers'],
  people: ['Marel the Seal-Cutter', 'Queen Oshava', 'Brother Teren of the Kitchen', 'Judge Ilasur', 'Nemi the Wool-Dyer', 'Vardun of the Crooked Banner', 'Sister Kelat', 'Aruk the Date-Seller'],
  rulers: ['Oshava III', 'Kallum the Taxed', 'Emperor Serev of the Steps', 'Regent Namaru'],
  scribes: ['Ilen son of Koth', 'Mavri of the blue thumb', 'Tessun the cold-handed', 'Orat who corrected in green'],
  relics: ['bronze censer of Veyr', 'split lapis seal', 'banner with nine soot marks', 'cedar spoon of the hostel', 'relic case of hammered tin'],
  objects: ['oil lamp', 'tax ledger', 'porphyry stair', 'cracked mosaic', 'dyed wool cord', 'cistern chain', 'military standard', 'date basket'],
  animals: ['ash ibex', 'cistern eel', 'salt crow', 'green-throated lizard', 'mosaic moth'],
  plants: ['bitter myrrh-leaf', 'date palm', 'blue onion', 'desert rue', 'lampwort'],
  disputes: ['whether eight lamps were present or seven badly trimmed ones', 'whether the seal was broken before the oath', 'whether the frontier shrine paid the drought tax twice', 'whether the potter belonged in the royal descent'],
  audiences: ['novices in the lower court', 'pilgrims sleeping near the gate', 'provincial judges', 'widows of the salt road', 'kitchen brothers before dawn'],
  materials: ['vellum darkened by lamp soot', 'ink thinned with cistern water', 'rubric red made from poor cinnabar', 'green correction pigment', 'gold leaf rubbed nearly flat']
};
