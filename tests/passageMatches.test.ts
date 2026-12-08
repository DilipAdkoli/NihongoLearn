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
    ["本屋", "営業時間", "本"],
  );
});
test("lookup handles width variants, empty entries and unmatched text", () => {
  assert.deepEqual(passageMatches("ﾊﾞｽ", ["", "バス"]), ["バス"]);
  assert.deepEqual(passageMatches("。", ["本"]), []);
});
