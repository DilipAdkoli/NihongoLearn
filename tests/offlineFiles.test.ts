import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { inventory, scannerFiles } from "../src/studio/offlineFiles.ts";
test("Offline readiness distinguishes partial and complete scanner data from other caches", () => {
  const partial = inventory([
    "/index.html",
    "/_expo/static/js/web/main.js",
    "/reference/words.json",
    "/lesson.mp3",
    "/lesson.mp3",
    "/reference/kanji.json",
    scannerFiles[0],
    "/reference/ocr-old/jpn.traineddata.gz",
  ]);
  assert.ok(partial.shell && partial.words);
  assert.equal(partial.audio, 1);
  assert.equal(partial.writing, false);
  assert.equal(partial.saved.length, 1);
  assert.equal(partial.missing.length, 6);
  const full = inventory([
    ...scannerFiles,
    "/reference/kanji.json",
    "/reference/diagrams.json",
  ]);
  assert.equal(full.missing.length, 0);
  assert.equal(full.writing, true);
  assert.equal(full.shell, false);
});
test("The optional scanner list contains only local versioned files and both language packs", () => {
  assert.equal(new Set(scannerFiles).size, 7);
  assert.ok(
    scannerFiles.every((f) => /^\/reference\/ocr-v7\/[a-z0-9._-]+$/.test(f)),
  );
  assert.ok(
    scannerFiles.includes("/reference/ocr-v7/jpn.traineddata.gz") &&
      scannerFiles.includes("/reference/ocr-v7/jpn_vert.traineddata.gz"),
  );
  const app = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  assert.deepEqual(
    app.shortcuts.map((s: { url: string }) => s.url),
    ["/daily-plan", "/review", "/studio?tool=words", "/studio?tool=scan"],
  );
});
