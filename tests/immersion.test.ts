import test from "node:test";
import assert from "node:assert/strict";
import {
  annotate,
  wordIndex,
  parseDocument,
  cueAt,
  timecode,
} from "../src/studio/immersion.ts";
test("SRT and WebVTT ignore markup, handle hours and gaps and keep multi-line captions", () => {
  const cues = parseDocument(
    "\ufeffWEBVTT\r\n\r\nA\r\n00:01.020 --> 00:02.300 align:start\r\n<b>雨</b>\r\nです\r\n\r\n02:05:01.050 --> 02:05:02.150\r\n次",
  );
  assert.deepEqual(cues[0], { text: "雨\nです", start: 1.02, end: 2.3 });
  assert.equal(cues[1].start, 7501.05);
  assert.equal(cueAt(cues, 1.02), 0);
  assert.equal(cueAt(cues, 2.3), -1);
  assert.equal(cueAt(cues, 7501.1), 1);
  assert.equal(timecode(64.1), "01:04");
  assert.deepEqual(
    parseDocument("1\n00:00:00,000 --> 00:00:01,200\nこんにちは"),
    [{ start: 0, end: 1.2, text: "こんにちは" }],
  );
  assert.throws(() => parseDocument("00:02.000 --> 00:01.123\ninvalid"));
  assert.throws(() => parseDocument("", true));
  assert.throws(() => parseDocument("a".repeat(100001)));
  assert.deepEqual(
    parseDocument("朝。昼！\n夜").map((c) => c.text),
    ["朝。", "昼！", "夜"],
  );
});
test("Longer words and inflected kana and kanji retain their dictionary entries", () => {
  const idx = wordIndex(
    [
      { spelling: "本", kana: "ほん", meaning: "book" },
      { spelling: "本屋", kana: "ほんや", meaning: "bookstore" },
    ],
    [],
  );
  const line = "本屋に行った。のまなかった！🍵";
  const pieces = annotate(line, idx);
  assert.equal(pieces.map((x) => x.text).join(""), line);
  assert.equal(pieces[0].matches?.[0].meaning, "bookstore");
  assert.equal(pieces[2].matches?.[0].spelling, "行く");
  assert.equal(pieces[2].matches?.[0].surfaceReading, "いった");
  assert.equal(pieces[4].matches?.[0].spelling, "飲む");
});
