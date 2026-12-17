import { test } from "node:test";
import assert from "node:assert/strict";
import { quest, periodKey, progress, bank } from "../src/studio/quests.ts";
test("Daily and weekly rounds are stable in local time with each core activity represented", () => {
  const mon = new Date(2026, 11, 14, 18);
  for (const period of ["Daily", "Weekly"] as const) {
    const { key, items } = quest(period, mon);
    assert.equal(items.length, period === "Daily" ? 5 : 12);
    assert.equal(new Set(items).size, items.length);
    assert.equal(new Set(items.map((q) => q.id.split(":")[0])).size, 4);
    assert.deepEqual(quest(period, new Date(2026, 11, 14, 20)).items, items);
    const attempt = {
      id: "quest:" + key + ":" + items[1].id,
      kanaId: items[1].id,
      correct: true,
      answer: items[1].answer,
      mode: "recognition" as const,
      at: mon.getTime(),
    };
    assert.equal(progress(key, items, [attempt, attempt]).length, 1);
    assert.equal(progress(key + "-old", items, [attempt]).length, 0);
  }
  assert.equal(
    periodKey("Weekly", new Date(2026, 11, 20, 23, 59)),
    periodKey("Weekly", mon),
  );
  assert.notEqual(
    periodKey("Weekly", new Date(2026, 11, 21)),
    periodKey("Weekly", mon),
  );
});
test("Each challenge has a unique ID, explanation and one correct choice", () => {
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
  for (const item of bank) {
    assert.ok(item.feedback);
    assert.equal(item.choices.filter((c) => c === item.answer).length, 1);
    assert.equal(new Set(item.choices).size, item.choices.length);
  }
});
