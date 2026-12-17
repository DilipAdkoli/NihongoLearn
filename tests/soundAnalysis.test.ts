import assert from "node:assert/strict";
import test from "node:test";
import { analyze, chart, morae } from "../src/studio/soundAnalysis.ts";
test("Mora timing keeps nasals, geminates and long vowels separate", () => {
  assert.deepEqual(morae("きょうは、きって。"), [
    "きょ",
    "う",
    "は",
    "き",
    "っ",
    "て",
  ]);
  assert.deepEqual(morae("ティーと パン"), ["ティ", "ー", "と", "パ", "ン"]);
  assert.deepEqual(morae("がっこう"), ["が", "っ", "こ", "う"]);
});
test("Pitch and silence analysis handles quiet samples and a tone with a gap", () => {
  const blank = analyze(new Float32Array(8000), 8000);
  assert.equal(blank.duration, 0);
  assert.equal(chart(blank).pitch, "");
  const tone = Float32Array.from({ length: 16000 }, (_, i) =>
    i >= 4800 && i < 11200
      ? 0
      : 0.45 * Math.sin((2 * Math.PI * 200 * i) / 16000),
  );
  const result = analyze(tone, 16000);
  assert.ok(Math.abs(result.median - 200) < 5);
  assert.ok(Math.abs(result.silence - 0.4) < 0.03);
  assert.equal(result.pauses, 1);
  assert.ok(chart(result).pitch.startsWith("M"));
  assert.doesNotMatch(chart(result).pitch, /NaN|Infinity/);
});
