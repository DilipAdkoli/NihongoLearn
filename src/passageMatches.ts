export function passageMatches(passage: string, spellings: readonly string[]) {
  const text = passage.normalize("NFKC");
  const candidates = [...new Set(spellings.filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  );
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
  return [...matches];
}
