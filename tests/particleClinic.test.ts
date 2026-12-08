import assert from "node:assert/strict";
import test from "node:test";
import {
  particleClinic,
  particleOptions,
  readParticle,
} from "../src/particlePrompts.ts";

test("each particle prompt has a single gap and an available answer", () => {
  assert.equal(
    new Set(particleClinic.map(([prompt]) => prompt)).size,
    particleClinic.length,
  );
  for (const [prompt, meaning, answer, explanation] of particleClinic) {
    assert.equal(prompt.split("＿").length, 2);
    assert.ok(particleOptions.includes(answer));
    assert.ok(meaning && explanation);
  }
});

test("typed answers accept Japanese IME and common romanizations", () => {
  for (const [input, expected] of [
    [" ＤＥ ", "で"],
    ["wo", "を"],
    ["o", "を"],
    ["に", "に"],
    ["to", "と"],
    ["ka", "ka"],
  ]) {
    assert.equal(readParticle(input), expected);
  }
});
