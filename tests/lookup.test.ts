import assert from "node:assert/strict";
import test from "node:test";
import {
  searchWords,
  formMatches,
  readingQuery,
  queryText,
} from "../src/studio/lookup.ts";
const list = [
  {
    spelling: "小学校",
    kana: "しょうがっこう",
    meaning: "elementary school",
    common: false,
  },
  {
    spelling: "学校",
    kana: "がっこう",
    meaning: "school / school building",
    common: true,
  },
  { spelling: "飲む", kana: "のむ", meaning: "to drink", common: true },
];
test("Lookups normalize highlighted text, prioritize exact meanings and accept romaji and katakana", () => {
  for (const q of [
    "学校",
    "ＧＡＫＫＯＵ",
    "がっこう",
    "ガッコウ",
    "「学校。」",
    "school",
  ]) {
    assert.equal(searchWords(list, q)[0]?.spelling, "学校");
  }
  assert.equal(queryText(" 「学校」。 "), "学校");
  assert.equal(readingQuery("taberu"), "たべる");
  assert.equal(searchWords(list, "school", true).length, 1);
  assert.equal(searchWords(list, "がっこう elementary")[0].spelling, "小学校");
  assert.equal(searchWords(list, "").length, 3);
  assert.deepEqual(searchWords(list, "absent"), []);
});
test("Dictionary links inflected words to their base and distinguishes plain and polite past", () => {
  for (const q of ["飲んだ！", "nonda", "ノンダ"]) {
    assert.equal(formMatches(q)[0]?.spelling, "飲む");
    assert.equal(formMatches(q)[0]?.form, "Plain past");
  }
  assert.equal(formMatches("飲みました")[0]?.form, "Polite past");
  assert.deepEqual(formMatches("学校"), []);
});
