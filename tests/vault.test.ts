import { test } from "node:test";
import assert from "node:assert/strict";
import { newCode, credentials, seal, unseal } from "../src/studio/vault.ts";
import {
  groups,
  makeGame,
  invite,
  gameItems,
  addPost,
  addScore,
  parseRoom,
  type Room,
} from "../src/studio/matches.ts";
import { combine } from "../src/studio/combine.ts";
import { exportAll, readAll } from "../src/studio/portable.ts";
import type { StudyData } from "../src/storage.types";

test("Account codes isolate recovery, derive separate opaque proofs and authenticate compressed records", async () => {
  const code = newCode("account");
  const access = await credentials("account", code);
  const other = await credentials("account", newCode("account"));
  assert.notEqual(access.proof, code.slice(3));
  assert.notEqual(access.proof, other.proof);
  await assert.rejects(credentials("room", code));
  for (const sample of ["猫", "春はあけぼの。".repeat(1500)]) {
    const encrypted = await seal(access, sample);
    assert.notEqual(encrypted, await seal(access, sample));
    assert.equal(
      await unseal(await credentials("account", code), encrypted),
      sample,
    );
    await assert.rejects(unseal(other, encrypted));
    await assert.rejects(unseal(access, "invalid!"));
    await assert.rejects(
      unseal(access, (encrypted[0] === "A" ? "B" : "A") + encrypted.slice(1)),
    );
  }
});
test("Cross-device merge is repeatable and keeps both answer histories", () => {
  const device = (id: string) =>
    ({
      seen: [id],
      attempts: [
        {
          id,
          at: 1,
          kanaId: id,
          mode: "recognition",
          answer: "あ",
          correct: true,
        },
      ],
      savedWords: [id],
    }) as StudyData;
  const a = device("a"),
    b = device("b");
  const first = combine(
    a,
    { favorites: ["rooms"] },
    exportAll(b, { favorites: ["course"] }, new Date()),
  );
  const repeat = combine(a, { favorites: ["rooms"] }, first.merged);
  assert.deepEqual(readAll(repeat.merged), readAll(first.merged));
  assert.deepEqual(repeat.studio.favorites, ["rooms", "course"]);
  assert.equal(readAll(first.merged).progress.attempts.length, 2);
});
test("All multiplayer topics have stable challenges, validated invitations and bounded room history", () => {
  for (const g of groups) {
    const game = makeGame(g, 56835);
    const share = invite(JSON.stringify(game), "3");
    assert.deepEqual(share, { game, score: 3 });
    assert.equal(new Set(game.ids).size, 5);
    assert.ok(gameItems(game).every((q) => q.choices.includes(q.answer)));
    assert.equal(invite(JSON.stringify(game), "6"), undefined);
  }
  assert.equal(invite("{}", "1"), undefined);
  assert.throws(() => parseRoom('{"game":"foo"}'));
  let r: Room = { game: makeGame("Mixed", 3), posts: [], results: [] };
  r = addScore(addScore(addScore(r, "A", 3), "A", 1), "B", 5);
  assert.deepEqual(r.results, [
    { name: "B", score: 5 },
    { name: "A", score: 3 },
  ]);
  for (let i = 0; i < 44; i++) r = addPost(r, "A", "tip" + i);
  assert.equal(r.posts.length, 40);
  assert.throws(() => addPost(r, "A", ""));
});
