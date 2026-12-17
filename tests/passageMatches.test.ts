import assert from "node:assert/strict";
import test from "node:test";
import { passageMatches } from "../src/passageMatches.ts";

test("passage lookup favors the longest spelling and lists repeats once", () => {
  assert.deepEqual(
    passageMatches("本屋の営業時間。本屋と本。", [
      "本",
      "本屋",
      "営業時間",
      "時間",
    ]),
    ["本屋", "営業時間", "本"].map((surface) => ({
      surface,
      spelling: surface,
    })),
  );
});
test("lookup handles width variants, empty entries and unmatched text", () => {
  assert.deepEqual(passageMatches("ﾊﾞｽ", ["", "バス"]), [
    { surface: "バス", spelling: "バス" },
  ]);
  assert.deepEqual(passageMatches("。", ["本"]), []);
});

test("matched verb forms open their available dictionary entry", () => {
  const text =
    "食べませんでした。飲んだ。行って。働かなかった。勉強して。食べませんでした。";
  assert.deepEqual(
    passageMatches(text, ["食べる", "飲む", "行く", "働く", "勉強する"]),
    [
      { surface: "食べませんでした", spelling: "食べる" },
      { surface: "飲んだ", spelling: "飲む" },
      { surface: "行って", spelling: "行く" },
      { surface: "働かなかった", spelling: "働く" },
      { surface: "勉強して", spelling: "勉強する" },
    ],
  );
  assert.deepEqual(passageMatches("行った", ["飲む"]), []);
});

test("lookup links kana-only inflections and prefers an exact dictionary spelling", () => {
  assert.deepEqual(
    passageMatches("のみました。べんきょうして、ねる。", [
      "飲む",
      "勉強する",
      "寝る",
    ]),
    [
      { surface: "のみました", spelling: "飲む" },
      { surface: "べんきょうして", spelling: "勉強する" },
      { surface: "ねる", spelling: "寝る" },
    ],
  );
  assert.deepEqual(passageMatches("かえる", ["帰る", "かえる"]), [
    { surface: "かえる", spelling: "かえる" },
  ]);
});
