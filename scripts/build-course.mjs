import {
  allWords,
  commonestFirst,
  loadCommonWords,
} from "@johnmorrisdotca/jisho/words";
import { loadExamples, exampleCredit } from "@johnmorrisdotca/jisho/examples";
import { copyFile, writeFile } from "node:fs/promises";

// The bands organize revision by the most advanced written character.
// Frequency helps distribute kana-only words, for which kanji give no signal.
export async function buildCourse(index, output) {
  const known = new Map(index.map((k) => [k.glyph, k.level ?? 1]));
  const band = (value, fallback) => {
    const glyphs = value.match(/\p{Script=Han}/gu);
    return (
      "N" +
      (glyphs ? Math.min(...glyphs.map((g) => known.get(g) ?? 1)) : fallback)
    );
  };
  const entries = new Set(),
    seen = new Set(),
    lines = new Set(),
    translations = new Set();
  const buckets = Object.fromEntries(
    [5, 4, 3, 2, 1].map((n) => ["N" + n, { words: [], examples: [] }]),
  );
  const source = commonestFirst(allWords(await loadCommonWords()));
  for (const w of source) {
    if (
      !w.id ||
      !w.meaning ||
      !w.reading ||
      !/^[\p{sc=Han}ぁ-んァ-ヶー々]+$/u.test(w.written) ||
      w.meaning.length > 110
    )
      continue;
    const fallback =
      w.rank <= 2000
        ? 5
        : w.rank <= 5000
          ? 4
          : w.rank <= 10000
            ? 3
            : w.rank <= 16000
              ? 2
              : 1;
    const level = band(w.written, fallback);
    if (!seen.has(w.written) && !entries.has(w.id)) {
      entries.add(w.id);
      seen.add(w.written);
      buckets[level].words.push([w.id, w.written, w.reading, w.meaning]);
    }
    for (const ex of await loadExamples(w)) {
      if (
        !ex.credit.id ||
        !ex.headword ||
        !ex.japanese.includes(ex.headword) ||
        ex.japanese.length < 6 ||
        ex.japanese.length > 80 ||
        !ex.english ||
        ex.english.length > 180 ||
        lines.has(ex.credit.id) ||
        translations.has(ex.english)
      )
        continue;
      const bucket = band(ex.japanese, ex.japanese.length < 16 ? 5 : 4);
      if (bucket === "N5" && ex.japanese.length > 22) continue;
      lines.add(ex.credit.id);
      translations.add(ex.english);
      buckets[bucket].examples.push([
        ex.credit.id,
        ex.japanese,
        ex.english,
        ex.headword,
        exampleCredit(ex),
      ]);
    }
  }
  for (const [level, v] of Object.entries(buckets)) {
    v.examples.sort((a, b) => a[1].length - b[1].length || a[0] - b[0]);
    console.log(level, v.words.length, "words,", v.examples.length, "examples");
    if (v.words.length < 300 || v.examples.length < 100)
      throw Error("Unexpected course size");
  }
  await writeFile(output + "/course.json", JSON.stringify(buckets));
  await copyFile(
    "node_modules/@johnmorrisdotca/jisho/NOTICE.md",
    output + "/jisho-notices.txt",
  );
  await copyFile(
    "node_modules/@johnmorrisdotca/jisho/LICENSE",
    output + "/jisho-license.txt",
  );
}
