import assert from "node:assert/strict";
import test from "node:test";
import { insights } from "../src/studio/insights.ts";
import type { Attempt } from "../src/storage.types.ts";
test("study reports honor local calendar days, future attempts and the latest answer", () => {
  const now = new Date(2026, 11, 17, 9);
  function answer(
    day: number,
    correct: boolean,
    mode: Attempt["mode"] = "recall",
  ): Attempt {
    return {
      id: String(day),
      kanaId: "particle:topic",
      mode,
      answer: "は",
      correct,
      at: new Date(2026, 11, day, 8).getTime(),
    };
  }
  const info = insights(
    [
      answer(16, true),
      answer(14, false),
      answer(15, true, "recognition"),
      answer(18, false),
    ],
    now,
  );
  assert.equal(info.today, 0);
  assert.equal(info.streak, 3);
  assert.equal(info.week, 3);
  assert.equal(info.xp, 15);
  assert.equal(info.weak, undefined);
  assert.deepEqual(info.skills, [{ name: "Particles", correct: 1, total: 1 }]);
});
