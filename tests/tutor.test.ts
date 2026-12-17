import test from "node:test";
import assert from "node:assert/strict";
import {
  topics,
  findTopics,
  makePrompt,
  generate,
  type DeviceModel,
} from "../src/studio/tutor.ts";
test("Offline lesson retrieval covers a question, contrast, grammar aliases and an unknown term", () => {
  assert.equal(new Set(topics.map((t) => t.id)).size, topics.length);
  assert.ok(topics.every((t) => t.choices.includes(t.answer)));
  assert.equal(
    findTopics("How do I ask for permission?")[0].id,
    "action-permission",
  );
  assert.equal(
    findTopics("What is the polite past tense?")[0].title,
    "The polite past with ました",
  );
  for (const q of ["は vs が", "wa vs ga"]) {
    const comparison = findTopics(q)
      .slice(0, 2)
      .map((t) => t.title)
      .join("");
    assert.match(comparison, /は/);
    assert.match(comparison, /が/);
  }
  assert.ok(findTopics("", "particles").every((t) => t.group === "particles"));
  assert.equal(findTopics("zzzyyyzzz").length, 0);
});
test("Device tutor bounds context and only includes optional learning signals when selected", () => {
  const previous = Array.from({ length: 5 }, (_, i) => ({
    prompt: "q" + i,
    reply: "answer",
  }));
  const payload = JSON.parse(
    makePrompt("Explain", "N5", "  help ", topics, previous),
  );
  assert.equal(payload.previous.length, 3);
  assert.equal(payload.lessons.length, 2);
  assert.equal(payload.learner, "help");
  assert.equal(payload.background, undefined);
  assert.equal(
    JSON.parse(makePrompt("Study advice", "N5", "help", [], [], "Kana 2/5"))
      .background,
    "Kana 2/5",
  );
});
test("Session release handles successful, failed and cancelled generation", async () => {
  let releases = 0;
  const api: DeviceModel = {
    availability: async () => "available",
    create: async () => ({
      prompt: async (q) => {
        if (!q) throw Error();
        return "  例  ";
      },
      destroy: () => {
        releases++;
      },
    }),
  };
  const ctrl = new AbortController();
  assert.equal(await generate(api, "hello", ctrl.signal, () => {}), "例");
  await assert.rejects(generate(api, "", ctrl.signal, () => {}));
  ctrl.abort();
  await assert.rejects(generate(api, "hello", ctrl.signal, () => {}));
  assert.equal(releases, 3);
});
