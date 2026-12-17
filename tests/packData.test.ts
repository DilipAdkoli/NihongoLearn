import assert from "node:assert/strict";
import test from "node:test";
import {
  packExercises,
  packJSON,
  convertCards,
  readPack,
  questionIssue,
} from "../src/studio/packData.ts";
const cards = ["あ", "い", "う", "え"].map((front, n) => ({
  id: "old" + n,
  front,
  back: "word " + n,
  reading: front,
  deck: "lesson",
  note: "never-share",
}));
const pack = {
  id: "mine",
  title: "My lesson",
  source: "My notes",
  introduction: "Listen first",
  revision: 1,
  items: convertCards(
    cards,
    (() => {
      let i = 0;
      return () => String(++i);
    })(),
  ),
};
test("Author files carry keys and notes without exporting private card data or progress", () => {
  const json = packJSON(pack);
  assert.ok(!json.includes("never-share"));
  assert.ok(!json.includes("old0"));
  assert.deepEqual(readPack(json), pack);
  const items = packExercises(pack);
  assert.equal(items.length, 4);
  assert.equal(items[0].id, "pack:mine:1");
  for (const q of items) {
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices.includes(q.answer));
  }
  assert.deepEqual(
    convertCards(cards.slice(0, 2), () => "a"),
    [],
  );
});
test("Reject invalid or repeated questions, bad versions and non-lesson files", () => {
  const q = { ...pack.items[0], answer: "あ", b: "ア" };
  assert.ok(questionIssue(q));
  assert.throws(() => packJSON({ ...pack, items: [q] }));
  assert.throws(() =>
    packJSON({ ...pack, items: [...pack.items, pack.items[0]] }),
  );
  assert.throws(() => readPack(JSON.stringify({ version: 9, lesson: pack })));
  assert.throws(() => readPack('{"schemaVersion":1,"study":{}}'));
});
