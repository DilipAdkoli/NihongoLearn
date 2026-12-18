import { readFile, writeFile, copyFile } from "node:fs/promises";

const root = "node_modules/openjlpt/";
const read = async (name) =>
  JSON.parse(await readFile(root + "data/json/" + name + ".json", "utf8"));
function examples(items) {
  return items?.map(({ ja, furigana, en, tatoeba_id }) => ({
    ja,
    furigana,
    en,
    tatoeba_id,
  }));
}

// A small group of useful words up front, then bring forward words built from
// kanji that have already been introduced. Keep the source band assignments.
const first =
  "私 あなた 人 日本 日本語 英語 名前 学生 先生 友達 はい いいえ これ それ あれ 何 本 水 お茶 ご飯 食べる 飲む 見る 聞く 話す 行く 来る する ある いる 一 二 三 四 五 六 七 八 九 十 百 千 円 時 分 今日 明日 昨日 今 朝 昼 夜 毎日 学校 家 駅 電車 車 店 買う 読む 書く 勉強 仕事 好き 大きい 小さい 新しい 古い 高い 安い 良い".split(
    " ",
  );
export async function buildGuide(output) {
  const data = {};
  const pos = await read("pos");
  const rank = new Map();
  // Resolve boundaries once on the build host. No segmenter or tokenizer is required on the phone.
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  const gaps = new Set();
  for (const level of ["N5", "N4", "N3", "N2", "N1"]) {
    const file = "/" + level.toLowerCase();
    const grammar = (await read("grammar" + file)).map(
      ({
        id,
        pattern,
        romaji,
        meaning,
        formation,
        notes,
        tags,
        examples: lines,
      }) => ({
        id,
        pattern,
        romaji,
        meaning,
        formation,
        notes,
        tags,
        examples: examples(lines),
      }),
    );
    const kanji = (await read("kanji" + file)).map(
      ({
        character,
        strokes,
        radical,
        onyomi,
        kunyomi,
        meanings,
        words,
        supplementary,
      }) => ({
        character,
        strokes,
        radical,
        onyomi,
        kunyomi,
        meanings,
        words,
        supplementary,
      }),
    );
    for (const k of kanji) rank.set(k.character, rank.size + 1);
    function order(v) {
      const top = first.indexOf(v.word);
      if (top >= 0) return top - first.length;
      const chars = Array.from(v.word).filter((c) => /\p{Script=Han}/u.test(c));
      if (!chars.length) return 0;
      return Math.max(...chars.map((c) => rank.get(c) ?? 10000));
    }
    const vocab = (await read("vocab" + file)).map(
      ({ id, word, reading, romaji, meanings, pos, examples: lines }) => ({
        id,
        word,
        reading,
        romaji,
        meanings,
        pos,
        examples: examples(lines),
      }),
    );
    if (level === "N5") {
      // Introduce the ordinary polite reading before its formal variant.
      const self = vocab.find((v) => v.word === "私");
      if (self) {
        self.reading = "わたし";
        self.romaji = "watashi";
        self.meanings = ["I", "myself"];
        for (const e of self.examples ?? [])
          if (e.furigana)
            e.furigana = e.furigana.replaceAll("{私|わたくし}", "{私|わたし}");
      }
    }
    // Spread kana-only words across the course instead of grouping them all first.
    const kana = vocab.filter((v) => order(v) === 0);
    const sorted = vocab
      .filter((v) => order(v) !== 0)
      .sort((a, b) => order(a) - order(b));
    kana.forEach((v, i) =>
      sorted.splice(
        Math.floor(((i + 1) * vocab.length) / (kana.length + 1)),
        0,
        v,
      ),
    );
    for (const v of sorted)
      for (const line of v.examples ?? []) {
        if (
          gaps.has(line.tatoeba_id) ||
          line.ja.split(v.word).length !== 2 ||
          line.ja.length < v.word.length + 3
        )
          continue;
        if (v.word.length < 2 && !/\p{Script=Han}/u.test(v.word)) continue;
        if (
          !Array.from(segmenter.segment(line.ja)).some(
            (s) => s.segment === v.word,
          )
        )
          continue;
        const spoken = line.furigana?.replace(/\{[^|}]+\|([^}]+)\}/g, "$1");
        if (spoken && !spoken.includes(v.reading)) continue;
        line.gap = true;
        gaps.add(line.tatoeba_id);
      }
    data[level] = { grammar, kanji, vocab: sorted };
  }
  await writeFile(output + "/guide.json", JSON.stringify({ pos, data }));
  await copyFile(root + "NOTICE.md", output + "/openjlpt.txt");
  await copyFile(root + "LICENSE", output + "/openjlpt-license.txt");
}
