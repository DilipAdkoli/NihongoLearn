// Dictionary form, polite stem, て-form and plain negative.
const lessonVerbs = [
  ["た", "食べる", "食べ", "食べて", "食べない"],
  ["の", "飲む", "飲み", "飲んで", "飲まない"],
  ["い", "行く", "行き", "行って", "行かない"],
  ["お", "起きる", "起き", "起きて", "起きない"],
  ["べんきょう", "勉強する", "勉強し", "勉強して", "勉強しない"],
  ["はたら", "働く", "働き", "働いて", "働かない"],
  ["かえ", "帰る", "帰り", "帰って", "帰らない"],
  ["ね", "寝る", "寝", "寝て", "寝ない"],
  ["ま", "曲がる", "曲がり", "曲がって", "曲がらない"],
] as const;

export function passageMatches(passage: string, spellings: readonly string[]) {
  const text = passage.normalize("NFKC");
  const dictionary = new Map(
    spellings.filter(Boolean).map((word) => [word, word]),
  );
  for (const [reading, lemma, stem, te, negative] of lessonVerbs) {
    if (!dictionary.has(lemma)) continue;
    const past = te.slice(0, -1) + (te.endsWith("で") ? "だ" : "た");
    const forms = [
      lemma,
      te,
      past,
      negative,
      negative.slice(0, -1) + "かった",
      ...["ます", "ました", "ません", "ませんでした"].map(
        (ending) => stem + ending,
      ),
    ];
    for (const form of forms) {
      const kana = form.replace(/^\p{Script=Han}+/u, reading);
      for (const variant of [form, kana])
        if (!dictionary.has(variant)) dictionary.set(variant, lemma);
    }
  }
  const candidates = [...dictionary.keys()].sort((a, b) => b.length - a.length);
  const matches = new Set<string>();
  for (let index = 0; index < text.length;) {
    const match = candidates.find((word) => text.startsWith(word, index));
    if (match) {
      matches.add(match);
      index += match.length;
    } else {
      index++;
    }
  }
  return [...matches].map((surface) => ({
    surface,
    spelling: dictionary.get(surface)!,
  }));
}
