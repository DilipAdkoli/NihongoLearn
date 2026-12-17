import { test } from "node:test";
import assert from "node:assert/strict";
import { paradigms, formOrder, explain } from "../src/studio/inflections.ts";
const word = (base: string) => paradigms.find((p) => p.base === base)!;
test("Verbs cover all godan endings, exceptions and irregular readings", () => {
  for (const [base, expected] of Object.entries({
    会う: "会って",
    歩く: "歩いて",
    行く: "行って",
    泳ぐ: "泳いで",
    待つ: "待って",
    話す: "話して",
    死ぬ: "死んで",
    遊ぶ: "遊んで",
    読む: "読んで",
    帰る: "帰って",
    寝る: "寝て",
    予約する: "予約して",
  }))
    assert.equal(word(base).written.link, expected);
  assert.equal(word("来る").readings.conditional, "くれば");
  assert.equal(word("来る").readings.negativePast, "こなかった");
  assert.equal(word("来る").readings.polite, "きます");
  assert.equal(word("切る").written.potential, "切れる");
  assert.equal(word("着る").written.potential, "着られる");
  assert.equal(word("話す").written.causative, "話させる");
  assert.equal(word("勉強する").readings.potential, "べんきょうできる");
  assert.equal(word("する").written.passive, "される");
  assert.equal(word("買う").written.negative, "買わない");
});
test("Adjectives and each drill include a kana target and explanation", () => {
  assert.equal(word("いい").written.negative, "よくない");
  assert.equal(word("いい").written.polite, "いいです");
  assert.equal(word("きれい").written.noun, "きれいな");
  assert.equal(word("高い").written.past, "高かった");
  assert.equal(word("高い").written.volitional, undefined);
  for (const entry of paradigms) {
    assert.ok(entry.meaning);
    for (const f of formOrder) {
      if (entry.written[f]) {
        assert.match(entry.readings[f]!, /^[ぁ-ん]+$/u);
        assert.ok(explain(entry, f));
      } else assert.equal(entry.readings[f], undefined);
    }
  }
});
