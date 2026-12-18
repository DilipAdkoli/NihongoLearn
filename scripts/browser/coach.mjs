export default async function coach({ go, p, choose, txt, assert, check }) {
  await go("/studio?tool=sensei");
  await choose("Coach");
  await choose("Start personal practice");
  for (let i = 0; i < 5; i++) {
    await p.locator(".choices button").first().click();
    await choose(i === 4 ? "See results" : "Next");
  }
  await choose("Back to coach");
  await choose("Prepare a tutor prompt");
  await txt("Optional device tutor").waitFor();
  await choose("Open model");
  await check();
  // Load the actual ESM module and check the API without downloading weights.
  await p.evaluate(async () => {
    await import("/reference/llm-0.2.89/start.js");
  });
  assert.ok(
    await p.evaluate(
      () => typeof window.nihongoWebLLM.MLCEngine === "function",
    ),
  );
  await p.evaluate(() => {
    Object.defineProperty(navigator, "gpu", {
      value: {
        requestAdapter: async () => ({ features: new Set(["shader-f16"]) }),
      },
      configurable: true,
    });
    window.nihongoWebLLM.MLCEngine = class {
      async reload(id) {
        window.loaded = id;
      }
      chat = {
        completions: {
          create: async ({ messages }) => {
            window.question = messages[1].content;
            return { choices: [{ message: { content: "Practice reply" } }] };
          },
        },
      };
      async interruptGenerate() {}
      async unload() {
        window.didUnload = true;
      }
    };
  });
  await choose("Built-in model");
  await choose("Open model");
  await choose("Load Qwen3 and ask");
  await txt("Practice reply").waitFor();
  assert.ok(
    await p.evaluate(
      () =>
        window.loaded === "Qwen3-0.6B-q4f16_1-MLC" &&
        window.question.includes("Coach me on my next five"),
    ),
  );
  await choose("Built-in model");
  await p.waitForFunction(() => window.didUnload);
  await check();
}
