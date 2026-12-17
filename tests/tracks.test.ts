import test from "node:test";
import assert from "node:assert/strict";
import { levels } from "../src/studio/examBank.ts";
import { units, objectives, matchesUnit } from "../src/studio/tracks.ts";
test("Each guided band links 20 word cards, five sentences and all 16 questions", () => {
  for (const l of levels) {
    const ids = objectives(l);
    assert.equal(ids.length, 41);
    assert.equal(new Set(ids).size, 41);
    assert.equal(units.filter((u) => u.level === l).length, 5);
  }
  for (const u of units) {
    assert.equal(u.words.length, 4);
    assert.equal(new Set(u.words.map((w) => w.meaning)).size, 4);
    assert.ok(u.words.every((w) => w.meaning && w.kana && w.spelling));
    assert.ok(matchesUnit(u, u.kana));
    assert.ok(matchesUnit(u, u.parts.join(" ")));
    assert.ok(!matchesUnit(u, [...u.parts].reverse().join("")));
    assert.ok(!matchesUnit(u, ""));
  }
});
