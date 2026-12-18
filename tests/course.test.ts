import test from "node:test";
import assert from "node:assert/strict";
import { levels } from "../src/studio/examBank.ts";
import { patterns } from "../src/studio/patterns.ts";
import {
  materials,
  courseReviews,
  distribute,
  type Corpus,
} from "../src/studio/course.ts";
import { studioItems, studioId } from "../src/studio/retryItems.ts";
test("Every pattern has a unique lesson, a model, a gap and an offline review", () => {
  const ids = new Set(patterns.map((p) => p.id));
  assert.equal(ids.size, 100);
  for (const l of levels)
    assert.equal(patterns.filter((p) => p.level === l).length, 20);
  const map = studioItems(ids, [], [], []);
  for (const p of patterns) {
    assert.ok(p.guide && p.fill && p.english && p.model.endsWith("。"));
    assert.match(p.id, studioId);
    assert.equal(p.stem.replace("＿", p.fill), p.model);
    assert.equal(map.get(p.id)?.answer, p.fill);
  }
});
test("Course reviews preserve the original form and attribution, isolated by band", () => {
  const data = Object.fromEntries(
    levels.map((l) => [
      l,
      {
        words: [[10, "学校", "がっこう", "school"]],
        examples: [
          [
            12,
            "学校に行きます。",
            "I go to school.",
            "学校",
            "Example attribution",
          ],
        ],
      },
    ]),
  ) as Corpus;
  const book = materials(data, "N5", [
    {
      glyph: "一",
      rank: 2,
      level: 5,
      meanings: ["one"],
      on: ["イチ"],
      kun: [],
    },
  ]);
  assert.equal(book.Kanji[0].id, "character:一");
  const selected = new Set([book.Words[0].id, book.Sentences[0].id]);
  const found = courseReviews(selected, data);
  assert.equal(found.length, 2);
  assert.equal(found[0].kana, "がっこう");
  assert.equal(found[1].feedback, "Example attribution");
  assert.ok(found.every((r) => studioId.test(r.id)));
  for (let n = 1; n < 75; n++) {
    const items = Array.from({ length: n }, (_, i) => ({
      ...book.Words[0],
      id: String(i),
    }));
    const blocks = distribute(items);
    assert.deepEqual(blocks.flat(), items);
    assert.ok(
      blocks.every((b) => b.length >= Math.min(n, 4) && b.length <= 13),
    );
  }
});
