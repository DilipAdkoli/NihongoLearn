import test from "node:test";
import assert from "node:assert/strict";
import { stories, storyWords, dailyWord } from "../src/studio/stories.ts";
import { studioItems } from "../src/studio/retryItems.ts";
test("Story prompts have distinct options and link back to a real line and review item", () => {
  const keys = new Set<string>();
  assert.equal(stories.length, 12);
  assert.equal(storyWords.length, 72);
  for (const story of stories) {
    assert.equal(story.lines.length, 4);
    assert.equal(story.gaps.length, 6);
    for (const q of [story.check, ...story.gaps]) {
      assert.equal(new Set(q.choices).size, 3);
      assert.ok(q.choices.includes(q.answer));
      keys.add(q.id);
    }
    for (const [i, c] of story.cards.entries()) {
      assert.ok(c.note);
      assert.equal(story.gaps[i].stem.replace("＿＿", c.front), c.note);
      assert.ok(!story.gaps[i].stem.includes(c.front));
      keys.add(c.id);
    }
    story.lines.forEach((_, i) =>
      keys.add("dictation:" + story.book.id + ":" + i),
    );
  }
  assert.equal(keys.size, 12 * 17);
  assert.equal(studioItems(keys, [], [], []).size, keys.size);
});
test("The daily word cycles through each card once and stays fixed across a local day", () => {
  const ids = new Set<string>();
  for (let i = 1; i <= 72; i++) {
    const a = dailyWord(new Date(2026, 11, i, 0));
    const b = dailyWord(new Date(2026, 11, i, 23));
    assert.equal(a.card.id, b.card.id);
    ids.add(a.card.id);
  }
  assert.equal(ids.size, 72);
});
