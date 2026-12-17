import test from "node:test";
import assert from "node:assert/strict";
import {
  studioItems,
  revision,
  retryMatches,
} from "../src/studio/retryItems.ts";
import type { StudyData, Attempt } from "../src/storage.types";
test("Study tool review restores models across sources, respects script and ignores removed custom cards", () => {
  const ids = [
    "unit:N5:location",
    "unit:N5:location:0",
    "verb:飲む:past",
    "dictation:desk-objects:0",
    "story:exam:N5:bad",
    "roleplay:checkin-0",
    "culture:names",
    "exam:N5:drink",
    "script-card:a",
    "custom:removed",
    "lex:日本語-にほんご",
    "character:駅",
  ];
  const map = studioItems(
    new Set(ids),
    [],
    [
      {
        spelling: "日本語",
        kana: "にほんご",
        meaning: "Japanese",
        common: true,
      },
    ],
    [{ glyph: "駅", meanings: ["station"] }],
  );
  assert.equal(map.size, ids.length - 2);
  assert.ok(!map.has("custom:removed"));
  assert.ok(retryMatches(map.get(ids[2])!, "のんだ"));
  assert.ok(retryMatches(map.get(ids[5])!, "予約しています"));
  assert.ok(!retryMatches(map.get("script-card:a")!, "ア"));
  assert.ok(retryMatches(map.get("script-card:a")!, "あ"));
  assert.equal(map.get(ids[3])!.audio, "A: これは本ですか。");
  assert.ok(retryMatches(map.get("lex:日本語-にほんご")!, "にほんご"));
});
test("A correct retry removes a multiple choice miss and schedules a typed review", () => {
  const ids = ["verb:飲む:past", "culture:names", "grammar:desu"];
  const attempts: Attempt[] = ids.map((kanaId, i) => ({
    id: String(i),
    kanaId,
    mode: i === 0 ? "recall" : "recognition",
    answer: "x",
    correct: false,
    at: 1000,
  }));
  const data = { attempts, seen: [] } as unknown as StudyData;
  const before = revision(data, 2000, [], [], []);
  assert.equal(before.length, 2);
  attempts.push(
    ...attempts.map((a) => ({ ...a, id: a.id + "c", correct: true, at: 3000 })),
  );
  const after = revision(data, 4000, [], [], []);
  assert.equal(after.length, 1);
  assert.equal(after[0].missed, false);
  assert.ok(after[0].due > 4000);
});

test("A lesson miss uses the current answer key and leaves the queue after the lesson is removed", () => {
  const pack = {
    id: "x",
    title: "Train",
    introduction: "",
    source: "",
    revision: 1,
    items: [
      {
        id: "q",
        stem: "駅",
        prompt: "Reading?",
        answer: "えき",
        b: "やま",
        c: "さかな",
        feedback: "Station",
      },
    ],
  };
  const attempts: Attempt[] = [
    {
      id: "a",
      kanaId: "pack:x:q",
      answer: "やま",
      correct: false,
      mode: "recognition",
      at: 1000,
    },
  ];
  const data = { attempts, seen: [] } as unknown as StudyData;
  const [item] = revision(data, 2000, [], [], [], [pack]);
  assert.equal(item.skill, "My lessons");
  assert.ok(retryMatches(item, "えき"));
  assert.equal(revision(data, 2000, [], [], [], []).length, 0);
  attempts.push({
    ...attempts[0],
    answer: "えき",
    correct: true,
    at: 3000,
    id: "b",
  });
  assert.equal(revision(data, 4000, [], [], [], [pack]).length, 0);
});
