import assert from "node:assert/strict";
import test from "node:test";
import { scenarios, matchesModel, replyDiff } from "../src/studio/scenarios.ts";
import { writingStats } from "../src/studio/composition.ts";
import { toKana } from "wanakana";
test("Dialogues have unambiguous answer keys and accept their kana models", () => {
  const items = scenarios.flatMap((g) => g.lessons);
  assert.equal(scenarios.length, 17);
  assert.equal(items.length, 49);
  assert.equal(new Set(items.map((t) => t.id)).size, items.length);
  for (const t of items) {
    assert.equal(t.choices.filter((o) => matchesModel(t, o)).length, 1);
    assert.ok(matchesModel(t, t.reading));
    assert.ok(t.choices.includes(t.answer));
    assert.ok(!matchesModel(t, ""));
  }
  assert.ok(matchesModel(items[0], toKana("hajimemashite")));
  assert.equal(replyDiff("明日も。", "明日 も"), "Matches the model.");
  assert.match(replyDiff("飲みたい", "飲みます"), /character 3/);
});
test("Writing checks recognize scripts, repeated particles, endings and punctuation", () => {
  const s = writingStats("日本の本です。");
  assert.deepEqual(s.unique, ["日", "本"]);
  assert.equal(s.kanji, 3);
  assert.equal(s.kana, 3);
  assert.equal(s.warnings.length, 0);
  assert.equal(writingStats("私がが行くます").warnings.length, 3);
  assert.equal(writingStats("「おはよう。").warnings.length, 1);
});
