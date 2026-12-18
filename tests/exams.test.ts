import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, sections, questions } from "../src/studio/examBank.ts";
import {
  paperItems,
  evaluate,
  makePaper,
  bank,
  extended,
  longPaper,
  daysTo,
} from "../src/studio/examScoring.ts";
test("all five bands have unique answer keys, sections and listening scripts", () => {
  assert.equal(bank.size, questions.length + extended.length);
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

test("Extended forms have distinct questions with balanced skills and complete answer keys", () => {
  assert.equal(bank.size, 500);
  for (const l of levels) {
    const a = longPaper(l, "A"),
      b = longPaper(l, "B"),
      both = longPaper(l, "Both");
    assert.equal(new Set([...a, ...b]).size, 84);
    assert.deepEqual(new Set(both), new Set([...a, ...b]));
    for (const ids of [a, b]) {
      assert.equal(ids.length, 42);
      assert.deepEqual(
        sections.map(
          (s) => ids.filter((id) => bank.get(id)?.section === s).length,
        ),
        [22, 12, 4, 4],
      );
      const mock = makePaper(l, l, ids, 45, 1);
      for (const id of ids) {
        const q = bank.get(id)!;
        assert.ok(q.reason && q.prompt && q.choices.includes(q.answer));
        assert.equal(new Set(q.choices).size, q.choices.length);
        if (q.section === "Grammar") assert.ok(q.prompt.includes("（　）"));
        mock.selections[id] = q.answer;
      }
      assert.equal(evaluate(mock).correct.length, 42);
    }
  }
});
