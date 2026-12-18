import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/studio/catalog.ts";
import {
  findTools,
  sections,
  toggleFavorite,
  favoriteTools,
} from "../src/studio/directory.ts";
import { mergeTools, parseTools } from "../src/studio/portable.ts";
test("Every web tool has one activity and can be found by title or symbol", () => {
  assert.deepEqual(
    Object.values(sections).flat().sort(),
    catalog.map((t) => t.id).sort(),
  );
  for (const t of catalog)
    for (const q of [t.symbol, t.label]) {
      assert.ok(findTools(q, "All", []).includes(t));
    }
  assert.equal(findTools("N5 JLPT", "Practice", [])[0]?.id, "exam");
  assert.equal(findTools("Ｎ５  JLPT", "Study", [])[0]?.id, "path");
});
test("Favorites stay ordered, survive a merge once and ignore missing tools", () => {
  const pins = toggleFavorite(["words"], "kanji");
  assert.deepEqual(pins, ["kanji", "words"]);
  assert.deepEqual(toggleFavorite(pins, "kanji"), ["words"]);
  assert.deepEqual(
    favoriteTools([...pins, "removed", "words"]).map((t) => t.id),
    pins,
  );
  assert.deepEqual(
    findTools("", "Favorites", pins).map((t) => t.id),
    pins,
  );
  const merged = mergeTools(
    parseTools({ favorites: pins }),
    parseTools({ favorites: ["words", "decks"] }),
  );
  assert.deepEqual(merged.favorites, ["kanji", "words", "decks"]);
  assert.throws(() => parseTools({ favorites: ["unknown"] }));
  assert.throws(() => parseTools({ favorites: ["words", "words"] }));
});
