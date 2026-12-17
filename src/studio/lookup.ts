import { toHiragana } from "wanakana";
import { clean } from "./cards.ts";
import { wordIndex, type Lexeme } from "./immersion.ts";

export type Word = Lexeme & { common: boolean };
const conjugations = wordIndex([], []);
export function queryText(input: string) {
  return input
    .normalize("NFKC")
    .trim()
    .replace(/^[「『（(“"]+|[」』）)”"。？！、.!?,]+$/gu, "")
    .trim();
}
export function readingQuery(input: string) {
  const term = clean(queryText(input));
  if (!/^[a-z'-]+$/.test(term)) return term;
  const kana = toHiragana(term);
  return /[a-z]/.test(kana) ? term : kana;
}
export function formMatches(input: string) {
  return (conjugations.get(readingQuery(input)) ?? []).filter((w) => w.form);
}
export function searchWords(
  words: readonly Word[],
  query: string,
  commonOnly = false,
) {
  const term = clean(queryText(query));
  if (!term) return commonOnly ? words.filter((w) => w.common) : words.slice();
  const kana = readingQuery(term);
  const parts = term.split(/\s+/);
  const matches: Word[][] = [[], [], [], []];
  for (const word of words) {
    if (commonOnly && !word.common) continue;
    const spelling = word.spelling,
      reading = clean(word.kana);
    const english = word.meaning.toLowerCase();
    if (
      spelling === term ||
      reading === term ||
      english.split(" / ").includes(term)
    ) {
      matches[0].push(word);
    } else if (reading === kana) matches[1].push(word);
    else if (
      spelling.startsWith(term) ||
      reading.startsWith(term) ||
      english.startsWith(term)
    )
      matches[2].push(word);
    else if (
      parts.every(
        (t) =>
          spelling.includes(t) || reading.includes(t) || english.includes(t),
      )
    )
      matches[3].push(word);
  }
  return matches.flat();
}
