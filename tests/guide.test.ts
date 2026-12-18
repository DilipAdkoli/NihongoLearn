import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../src/studio/examBank.ts";
import { guideFor, intro, type GuideData } from "../src/studio/guide.ts";
import { passages } from "../src/studio/passages.ts";
import { studioItems, retryMatches } from "../src/studio/retryItems.ts";

// CI exercises the pinned input before the public web bundle exists.
function read<T>(file: string): T {
  return JSON.parse(
    readFileSync("node_modules/openjlpt/data/json/" + file + ".json", "utf-8"),
  );
}
const corpus: GuideData = { pos: read("pos"), data: {} as GuideData["data"] };
for (const l of levels)
  corpus.data[l] = {
    grammar: read("grammar/" + l.toLowerCase()),
    vocab: read("vocab/" + l.toLowerCase()),
    kanji: read("kanji/" + l.toLowerCase()),
  };
test("The entire guide is reachable by ordered chapters, with unique, answerable exercises", () => {
  const guides = levels.map((l) => guideFor(corpus, l));
  const all = [intro, ...guides];
  assert.equal(intro.lessons.length, 24);
  assert.equal(all.flatMap((g) => g.chapters).length, 660);
  const lessons = all.flatMap((g) => g.chapters.flat());
  const audio = all.flatMap((g) => g.audio);
  assert.equal(audio.length, 12615);
  assert.equal(new Set(audio.map((x) => x.audio)).size, audio.length);
  const ids = new Set<string>();
  for (const x of [...lessons, ...audio]) {
    assert.ok(x.title && x.id && x.prompt && x.answer && x.feedback, x.id);
    assert.ok(!ids.has(x.id), x.id);
    ids.add(x.id);
    assert.ok(
      x.choices && x.choices.length >= 3 && x.choices.includes(x.answer),
      x.id,
    );
    assert.equal(new Set(x.choices).size, x.choices.length);
    if (x.kind === "Grammar")
      assert.ok(
        x.point &&
          x.examples &&
          x.examples.length >= 2 &&
          x.examples.at(-1)?.ja === x.stem,
      );
    if (x.kind === "Words") assert.ok(x.reading && x.sound);
    if (x.kind === "Audio sentences")
      assert.ok(x.audio && x.examples?.[0].tatoeba_id);
  }
  const count = (kind: string) => lessons.filter((x) => x.kind === kind).length;
  assert.deepEqual(
    ["Grammar", "Words", "Kanji", "Reading", "Listening"].map(count),
    [526, 7811, 2383, 40, 40],
  );
  assert.equal(
    lessons.filter((x) => x.kind === "Grammar").flatMap((x) => x.examples ?? [])
      .length,
    1526,
  );
  for (const g of guides)
    for (const chapter of g.chapters)
      assert.ok(chapter.length >= 11 && chapter.length <= 22);
});
test("Graded passages have paired questions and a distinct transcript or reading", () => {
  assert.equal(new Set(passages.map((p) => p.body)).size, 40);
  for (const l of levels) {
    const lessons = guideFor(corpus, l).lessons;
    for (const section of ["Reading", "Listening"]) {
      const subset = lessons.filter((x) => x.kind === section);
      assert.equal(subset.length, 8);
      assert.equal(new Set(subset.map((x) => x.group)).size, 4);
      for (const x of subset)
        assert.ok(
          x.point &&
            x.note &&
            (section === "Reading" ? x.stem && !x.audio : x.audio && !x.stem),
        );
    }
  }
});
test("The review queue can rebuild guide prompts and distinguish typed readings from choices", () => {
  const g = guideFor(corpus, "N5");
  const w = g.lessons.find((x) => x.kind === "Words" && x.title === "会う")!;
  const ids = new Set([
    intro.lessons[0].id,
    g.audio[1].id,
    "hand:" + w.id,
    w.id,
    ...["Kanji", "Grammar", "Reading", "Listening"].map(
      (k) => g.lessons.find((x) => x.kind === k)!.id,
    ),
  ]);
  const items = studioItems(ids, [], [], [], [], undefined, corpus);
  assert.deepEqual(new Set(items.keys()), ids);
  const typed = items.get("hand:" + w.id)!;
  assert.equal(typed.choices, undefined);
  assert.equal(retryMatches(typed, "アウ"), true);
  assert.equal(retryMatches(typed, "あお"), false);
  assert.ok(items.get(w.id)?.choices);
});
test("Sentence recall accepts the target and common readings, with no answer visible in the gap", () => {
  const dataset = structuredClone(corpus);
  const word = dataset.data.N5.vocab.find((w) => w.word === "私")!;
  word.reading = "わたし";
  word.examples![0].gap = true;
  const [gap] = guideFor(dataset, "N5").gaps;
  assert.ok(gap.stem?.includes("（　　）") && !gap.stem?.includes("私"));
  const retry = studioItems(
    new Set([gap.id]),
    [],
    [],
    [],
    [],
    undefined,
    dataset,
  ).get(gap.id)!;
  for (const input of ["わたし", "わたくし", "私"])
    assert.equal(retryMatches(retry, input), true);
  assert.equal(retryMatches(retry, "あなた"), false);
});
