import assert from "node:assert/strict";
import { test } from "node:test";
import { bank } from "../src/studio/quests.ts";
import { describeSet, personalSet } from "../src/studio/coaching.ts";
import type { Attempt } from "../src/storage.types";
test("Personal practice prioritizes repeated misses, checks delayed recall and avoids private answer text", () => {
  const now = Date.UTC(2026, 11, 18);
  function a(index: number, n: number, correct: boolean): Attempt {
    return {
      at: now - 86400000 * 3 + n,
      answer: "sensitive entry",
      kanaId: bank[index].id,
      correct,
      id: "a" + n,
      mode: "recognition",
    };
  }
  const sample = [
    a(0, 0, false),
    a(1, 1, false),
    a(1, 2, false),
    a(2, 3, true),
    a(3, 4, false),
    a(3, 5, true),
  ];
  const plan = personalSet(sample, now);
  assert.equal(plan[0].item.id, bank[1].id);
  assert.equal(new Set(plan.map((p) => p.item.id)).size, 5);
  assert.equal(plan.filter((p) => p.reason === "Revisit a miss").length, 2);
  assert.equal(plan.filter((p) => p.reason === "Check later recall").length, 2);
  assert.ok(!describeSet(plan).includes("sensitive entry"));
  assert.ok(describeSet(plan).length <= 1100);
  assert.ok(personalSet([], now).every((p) => p.reason === "New question"));
});
