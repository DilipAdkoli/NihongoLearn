import test from "node:test";
import assert from "node:assert/strict";
import { report, forecast, accuracy } from "../src/studio/retention.ts";
import { recallEstimates, reviewQueue } from "../src/review.ts";
import type { Attempt, StudyData } from "../src/storage.types";
const start = new Date(2026, 1, 1, 12).getTime();
const DAY = 86400000;
function answer(
  days: number,
  correct = true,
  mode: Attempt["mode"] = "recall",
  kanaId = "a",
): Attempt {
  return {
    id: String(days) + kanaId,
    kanaId,
    mode,
    correct,
    at: start + DAY * days,
    answer: "a",
  };
}
test("Delayed recall measures elapsed gaps including prior history, and never counts instant retries or future attempts", () => {
  const attempts = [
    answer(0),
    answer(10, false),
    answer(10.2),
    answer(11.2),
    answer(13),
    answer(10, true, "listening", "i"),
    answer(15, false),
  ];
  const row = report(attempts.reverse(), start + DAY * 13, 7);
  assert.deepEqual(row.delayed, { right: 2, total: 3 });
  assert.equal(row.old.total, 1);
  assert.equal(row.consistent, 1);
  assert.equal(row.first.total, 1);
  assert.equal(row.repeat.total, 4);
  assert.equal(row.modes.listening.total, 1);
  assert.equal(accuracy(row.delayed), "67%");
  assert.equal(accuracy(row.modes.recognition), "—");
  assert.equal(report(attempts, start + DAY * 13, 7, "Kanji").all.total, 0);
});
test("Other modes restart the 24 hour gap and multiple misses are counted by distinct prompt", () => {
  const row = report(
    [
      answer(0, false),
      answer(1.5, false, "recognition"),
      answer(2, false),
      answer(2.1),
    ],
    start + DAY * 3,
  );
  assert.equal(row.delayed.total, 0);
  assert.equal(row.hard, 1);
  assert.equal(row.consistent, 0);
});
test("Forecast uses the same due dates as the scheduler and counts each recall item once", () => {
  const attempts = [
    answer(0),
    answer(0.5),
    answer(5, false, "recognition", "u"),
    answer(9, true, "recall", "i"),
  ];
  const now = start + DAY * 8;
  const memory = forecast(attempts, now);
  assert.equal(memory.count, 1);
  assert.equal(memory.due, 1);
  assert.equal(memory.labels[0].count, 1);
  assert.equal(memory.labels.length, 7);
  assert.equal(forecast(attempts, now, "Grammar").estimate, null);
  const expected = reviewQueue(
    { attempts, seen: [] } as unknown as StudyData,
    ["a"],
    now,
  );
  assert.equal(recallEstimates(attempts, now)[0].dueAt, expected[0].dueAt);
  assert.ok(memory.estimate! > 0 && memory.estimate! < 100);
  assert.ok(memory.stability! > 0);
});
