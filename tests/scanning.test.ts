import test from "node:test";
import assert from "node:assert/strict";
import { layouts, pageSize, trimOCR } from "../src/studio/scanning.ts";
test("Keep scan proportions and limit memory use", () => {
  assert.deepEqual(pageSize(6600, 3000), { width: 2200, height: 1000 });
  assert.deepEqual(pageSize(400, 800), { width: 400, height: 800 });
  assert.throws(() => pageSize(0, 3));
  assert.equal(layouts["Vertical Japanese"], "5");
});
test("OCR cleanup keeps line breaks, English labels and number spacing", () => {
  assert.equal(
    trimOCR(" 日 本 語 を 勉 強 する 。\n\n\nRoom 205\n"),
    "日本語を勉強する。\n\nRoom 205",
  );
});
