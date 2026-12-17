import test from "node:test";
import assert from "node:assert/strict";
import {
  readAll,
  exportAll,
  mergeTools,
  parseTools,
  writeLocal,
} from "../src/studio/portable.ts";
import { makePaper } from "../src/studio/examScoring.ts";
import { questions } from "../src/studio/examBank.ts";
import type { StudyData } from "../src/storage.types";
const progress = {
  seen: ["ka"],
  savedWords: ["water"],
  attempts: [],
} as unknown as StudyData;
const active = makePaper("quiz", "N5", [questions[0].id], 20, 30);
const sample = {
  paper: active,
  books: [
    {
      id: "abc",
      title: "Lesson",
      cues: [{ text: "こんにちは", start: 0, end: 1 }],
    },
  ],
  cards: [
    {
      deck: "My cards",
      front: "一",
      back: "one",
      reading: "いち",
      id: "custom:1",
    },
  ],
  mnemonics: { 一: "line" },
  entries: [
    {
      id: "test",
      date: 2,
      body: "朝です。",
      notes: "Morning",
      title: "Today",
      prompt: "Free writing",
    },
  ],
};
test("portable backups preserve local progress, card IDs, tested answers, notes, books and test order", () => {
  const serialized = exportAll(progress, sample, new Date());
  const loaded = readAll(serialized);
  assert.deepEqual(loaded.studio, sample);
  assert.deepEqual(loaded.progress, progress);
  assert.deepEqual(
    readAll(JSON.stringify({ schemaVersion: 1, study: progress })).studio,
    {},
  );
  const merged = mergeTools(
    {
      ...sample,
      mnemonics: { 一: "my line" },
      cards: [{ ...sample.cards[0], back: "1" }],
    },
    sample,
  );
  assert.equal(merged.cards?.length, 1);
  assert.equal(merged.cards?.[0].back, "1");
  assert.equal(merged.mnemonics?.["一"], "my line");
  assert.deepEqual(mergeTools(merged, sample), merged);
  assert.equal(
    mergeTools({ paper: null, papers: [{ ...active, submitted: 6 }] }, sample)
      .paper,
    null,
  );
});
test("reject malformed and unsafe tool data and unknown tests before merge", () => {
  for (const v of [
    { unrelated: "no" },
    { cards: [{}] },
    { profile: { focus: 2 } },
    { paper: { ...active, index: 7 } },
    { paper: { ...active, items: [{ id: "bad", options: ["a", "b"] }] } },
    {
      paper: {
        ...active,
        items: [{ id: questions[0].id, options: ["fake", "word"] }],
      },
    },
    { books: [{ id: "book", title: "x", cues: [] }] },
  ])
    assert.throws(() => parseTools(v));
});
test("storage limits roll back earlier changes in this batch", () => {
  const store = new Map<string, string>([["nl:level", '"N4"']]);
  const fake = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, v: string) => {
      if (key === "nl:books") throw Error();
      store.set(key, v);
    },
    removeItem: (key: string) => store.delete(key),
  } as unknown as Storage;
  assert.throws(() => writeLocal(fake, "nl:", { ...sample, level: "N3" }));
  assert.deepEqual([...store], [["nl:level", '"N4"']]);
});
