import assert from "node:assert/strict";
import test from "node:test";
import {
  sampleStroke,
  centered,
  writingDistance,
  parts,
  byParts,
} from "../src/studio/handwriting.ts";
test("Equal stroke sampling normalizes offset, scale and pointer movement speed", () => {
  const from = sampleStroke([
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 60, y: 0 },
  ]);
  const to = sampleStroke([
    { x: 5, y: 26 },
    { x: 35, y: 26 },
  ]);
  assert.equal(from[3].x, 30);
  assert.equal(writingDistance(centered([from]), centered([to])), 0);
  assert.ok(writingDistance(centered([from]), centered([to.reverse()])) > 0.4);
  assert.ok(
    sampleStroke([
      { x: 2, y: 1 },
      { x: 2, y: 1 },
    ]).every((p) => p.x === 2),
  );
});
test("A single stroke can be missing, with symmetric penalty and no infinite rank for a dot", () => {
  const lines = [0, 20, 40].map((y) =>
    sampleStroke([
      { x: 0, y },
      { x: 40, y },
    ]),
  );
  const full = centered(lines),
    pair = centered([lines[0], lines[2]]);
  assert.ok(writingDistance(full, pair) > 0);
  assert.equal(writingDistance(full, pair), writingDistance(pair, full));
  assert.equal(writingDistance(full, pair), 0.11);
  assert.equal(writingDistance(full, [lines[0]]), Infinity);
  const dot = centered([sampleStroke([{ x: 6, y: 1 }])]);
  assert.equal(writingDistance(dot, dot), 0);
});
test("Component filtering is conjunctive and parts are unique", () => {
  assert.equal(new Set(parts.map((p) => p[0])).size, parts.length);
  for (const [_, __, examples] of parts)
    assert.equal(new Set(examples).size, examples.length);
  assert.ok(byParts("明", ["日", "月"]));
  assert.ok(byParts("休", ["亻", "木"]));
  assert.ok(!byParts("休", ["木", "日"]));
  assert.ok(byParts("語", ["口", "言"]));
});
