export const sourceLetters = [
  "b", "c", "d", "f", "g", "h", "j", "k", "l", "m", "n", "p", "r", "s", "t", "v", "y",
] as const;

export const sourceVowels = ["a", "e", "i", "o", "u", "a", "e", "o", "ae", "ie", "oa"] as const;

export const sourceName1 = [
  "Kos", "Jh", "An", "Ec", "En", "Lh", "Ha", "Het", "Gh", "Muz", "Mun", "Nem", "Hol", "Azh",
  "Ent", "Muf", "Suf", "Sef", "Zul", "Ben", "Ban", "Bev", "Lob", "Pol", "Pes", "Sup",
  "Shir", "Sar", "Sark", "Anor", "Amor", "Ar", "Al", "Olp", "Elp", "Em", "On", "Tum",
  "Tep", "Pos", "Cn", "Kn", "Del", "Det", "Dat", "Shav", "Vas", "Tern", "Kol", "Gant",
  "Jos", "Alph", "Men", "Tav", "Olen", "Mol", "Godr", "Dem", "Gol", "Mel", "Kat", "Duf",
  "Diam", "Lonn", "Kohl", "Elum", "Alum", "Palum", "Oner", "Anut", "Hem", "Colm", "Mol",
  "Kolet", "Uden", "Umen", "Amen", "Emen", "Imon", "Id", "Imod", "Bod", "Dob", "Lip",
  "Lek", "Lal", "Akhen", "Toll", "Est", "Kotr", "Gl", "Kl", "Tez", "Kn", "Vr", "Tr",
  "Av", "Ev", "Jh", "Gh", "Gr", "Dr", "Br", "Gl", "Tl", "Fr", "D", "C", "T", "P", "K", "L", "G", "F",
] as const;

export const sourceName2 = [
  "a", "o", "i", "y", "e", "u", "ei", "ul", "el", "al", "at", "ait", "em", "im", "om",
  "un", "oc", "es", "il", "al", "af", "of", "ex", "ox", "ack", "am", "yn", "in", "ent",
  "og", "oc", "et", "umn", "od", "ies", "ozn", "azn", "usan", "emr", "got", "kol",
  "cul", "ec", "ell", "ill", "ack",
] as const;

export const sourceName3 = [
  "os", "h", "ote", "un", "at", "ot", "us", "en", "a", "e", "o", "u", "i", "es", "ul",
  "ura", "ur", "or", "er", "el", "ol", "eo", "al", "at", "em", "os", "eg", "og", "um",
  "un", "ant", "enk", "atl", "ono", "oso", "osu", "asa", "as", "deo", "dul", "mol",
  "us", "ees", "am", "an", "ane", "one", "ami", "ien", "ien", "onne", "ento", "anka",
  "aka", "oco", "ecce", "uta", "espa", "ago", "aga", "age",
] as const;

export function uniqueFragments(values: readonly string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}
