import { patterns } from "./patterns.ts";
import { levels, type Level } from "./examBank.ts";
import type { Card } from "./cards";
import type { Retry } from "./retryItems";

export type Corpus = Record<
  Level,
  {
    words: [number, string, string, string][];
    examples: [number, string, string, string, string][];
  }
>;
export type Kanji = {
  glyph: string;
  level: number | null;
  rank: number | null;
  meanings: string[];
  on: string[];
  kun: string[];
};
export const areas = ["Grammar", "Words", "Kanji", "Sentences"] as const;
export type Area = (typeof areas)[number];
export type Exercise = Card & {
  stem?: string;
  model?: string;
  target?: string;
  source?: number;
};
export function materials(data: Corpus, level: Level, kanji: Kanji[]) {
  const book = data[level];
  const Grammar: Exercise[] = patterns
    .filter((p) => p.level === level)
    .map((p) => ({
      id: p.id,
      front: p.fill,
      reading: p.fill,
      back: p.english,
      note: p.guide,
      deck: level + " grammar",
      model: p.model,
      stem: p.stem,
    }));
  const Words: Exercise[] = book.words.map(([id, front, reading, back]) => ({
    id: "term:" + level + ":" + id,
    front,
    reading,
    back,
    deck: level + " words",
  }));
  const Sentences: Exercise[] = book.examples.map(
    ([source, front, back, target, note]) => ({
      id: "line:" + level + ":" + source,
      front,
      reading: "",
      back,
      target,
      note,
      source,
      deck: level + " sentences",
    }),
  );
  const Kanji: Exercise[] = kanji
    .filter((k) => k.level === Number(level.slice(1)) && k.meanings.length)
    .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999))
    .map((k) => ({
      id: "character:" + k.glyph,
      front: k.glyph,
      reading: k.glyph,
      back: k.meanings.slice(0, 3).join(", "),
      deck: level + " kanji",
      note: [k.on.slice(0, 3).join("、"), k.kun.slice(0, 3).join("、")]
        .filter(Boolean)
        .join(" · "),
    }));
  return { Grammar, Words, Kanji, Sentences };
}
export function courseReviews(ids: Set<string>, data?: Corpus): Retry[] {
  const found: Retry[] = [];
  for (const p of patterns)
    if (ids.has(p.id))
      found.push({
        id: p.id,
        answer: p.fill,
        prompt: p.english,
        stem: p.stem,
        feedback: p.model + " · " + p.guide,
      });
  if (data)
    for (const l of levels) {
      for (const [n, answer, kana, prompt] of data[l].words) {
        const id = "term:" + l + ":" + n;
        if (ids.has(id))
          found.push({
            id,
            answer,
            prompt,
            kana,
            feedback: "Read the word aloud, then try it again from memory.",
          });
      }
      for (const [n, answer, prompt, target, credit] of data[l].examples) {
        const id = "line:" + l + ":" + n;
        if (ids.has(id))
          found.push({
            id,
            answer,
            prompt,
            stem: "Recreate the full sentence with " + target,
            feedback: credit,
          });
      }
    }
  return found;
}
export function distribute(pool: Exercise[], size = 10) {
  const blocks: Exercise[][] = [];
  for (let i = 0; i < pool.length; i += size)
    blocks.push(pool.slice(i, i + size));
  if (blocks.length > 1 && blocks.at(-1)!.length < 4) {
    const end = blocks.pop()!;
    blocks.at(-1)!.push(...end);
  }
  return blocks;
}
