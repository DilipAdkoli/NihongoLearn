import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, sections, questions } from "../src/studio/examBank.ts";
import {
  paperItems,
  evaluate,
  makePaper,
  bank,
  daysTo,
} from "../src/studio/examScoring.ts";
test("all five bands have unique answer keys, sections and listening scripts", () => {
  assert.equal(bank.size, questions.length);
  for (const level of levels) {
    assert.equal(paperItems(level, "Mixed").length, 16);
    for (const section of sections) {
      const ids = paperItems(level, section);
      assert.ok(ids.length >= 3);
      for (const id of ids) {
        const q = bank.get(id)!;
        assert.ok(q.reason && q.prompt && q.choices.includes(q.answer));
        assert.equal(new Set(q.choices).size, 3);
        if (["Reading", "Listening"].includes(section)) assert.ok(q.passage);
      }
    }
  }
});
test("a timed placement survives a JSON round trip, counts omissions and suggests the first missed band", () => {
  const ids = paperItems("N5", "Placement");
  const sheet = makePaper("a", "Placement", ids, 5, 125);
  assert.equal(sheet.deadline, 300125);
  assert.equal(ids.length, 10);
  for (const id of ids.slice(0, 4)) sheet.selections[id] = bank.get(id)!.answer;
  const result = evaluate(JSON.parse(JSON.stringify(sheet)));
  assert.equal(result.correct.length, 4);
  assert.equal(result.missed.length, 6);
  assert.equal(result.recommended, "N3");
  assert.equal(
    result.summary.reduce((sum, s) => sum + s.total, 0),
    10,
  );
  assert.equal(daysTo("2027-01-01", new Date(2026, 11, 31, 23, 59)), 1);
});
