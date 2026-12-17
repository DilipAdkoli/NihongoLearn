import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addCards,
  answerMatches,
  cardRows,
  parseRows,
  uniqueCards,
} from "../src/studio/cards.ts";
test("deck imports validate the whole input, merge duplicates and export back to TSV", () => {
  const input = "猫\tねこ\tcat\tpet\n犬\tdog";
  const cards = addCards([], parseRows(input, "Animals"), () =>
    String(Math.random()),
  );
  assert.equal(
    addCards(cards, parseRows(input, "Animals"), () => "id").length,
    2,
  );
  assert.deepEqual(
    parseRows(cardRows(cards), "Animals"),
    parseRows(input, "Animals"),
  );
  assert.throws(() => parseRows(input + "\nbroken", "Animals"), /line 3/);
  assert.equal(uniqueCards([...cards, cards[0]]).length, 2);
  assert.ok(answerMatches(cards[0], " ﾈｺ "));
  assert.ok(answerMatches(cards[0], "猫"));
  assert.ok(!answerMatches(cards[1], ""));
});
