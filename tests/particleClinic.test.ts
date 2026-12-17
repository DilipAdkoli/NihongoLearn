import assert from "node:assert/strict";
import test from "node:test";
import {
  particleClinic,
  particleOptions,
  readParticle,
} from "../src/particlePrompts.ts";

test("each particle prompt has a single gap and an available answer", () => {
  assert.equal(
    new Set(particleClinic.map(([prompt]) => prompt)).size,
    particleClinic.length,
  );
  for (const [prompt, meaning, answer, explanation] of particleClinic) {
    assert.equal(prompt.split("＿").length, 2);
    assert.ok(particleOptions.includes(answer));
    assert.ok(meaning && explanation);
  }
});

test("typed answers accept Japanese IME and common romanizations", () => {
  for (const [input, expected] of [
    [" ＤＥ ", "で"],
    ["wo", "を"],
    ["o", "を"],
    ["に", "に"],
    ["to", "と"],
    ["ka", "か"],
    ["zzz", "zzz"],
  ]) {
    assert.equal(readParticle(input), expected);
  }
});

import { reviewQueue } from "../src/review.ts";
import { particleIds } from "../src/particlePrompts.ts";
import type { StudyData } from "../src/storage.types.ts";

test("recognition unlocks particle recall and typed recall schedules its next review", () => {
  assert.equal(new Set(particleIds).size, particleIds.length);
  const at = Date.UTC(2026, 11, 8);
  const data: StudyData = {
    seen: [],
    savedWords: [],
    attempts: [],
    dailyGoal: 0,
    overviewPath: 0,
    japaneseTextSize: 0,
    sound: true,
    romaji: true,
    darkMode: false,
  };
  const id = particleIds[0];
  assert.deepEqual(reviewQueue(data, particleIds, at), []);
  data.attempts.push({
    id: "first",
    kanaId: id,
    mode: "recognition",
    answer: "に",
    correct: false,
    at,
  });
  assert.deepEqual(reviewQueue(data, particleIds, at), [{ id, dueAt: at }]);
  data.attempts.push({
    id: "second",
    kanaId: id,
    mode: "recall",
    answer: "で",
    correct: true,
    at: at + 1,
  });
  assert.ok(reviewQueue(data, particleIds, at + 1)[0].dueAt > at + 1);
});

import { mistakeJournal } from "../src/mistakeJournal.ts";
import { particleJournal } from "../src/particlePrompts.ts";

test("particle mistakes include a sentence-specific retry and clear after correction", () => {
  const miss = {
    id: "a",
    kanaId: particleIds[1],
    mode: "recognition" as const,
    at: 1,
    answer: "で",
    correct: false,
  };
  const course = { particle: particleJournal };
  const [entry] = mistakeJournal([miss], course);
  assert.equal(entry.correctAnswer, "に");
  assert.deepEqual(entry.href, {
    pathname: "/learn",
    params: { particle: miss.kanaId },
  });
  assert.equal(
    mistakeJournal(
      [
        miss,
        {
          ...miss,
          id: "b",
          at: 2,
          mode: "recall",
          answer: "に",
          correct: true,
        },
      ],
      course,
    ).length,
    0,
  );
  assert.equal(readParticle("Wa"), "は");
  assert.equal(readParticle("e"), "へ");
});
