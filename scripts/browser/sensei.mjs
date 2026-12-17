export default async function sensei({ go, p, txt, choose, assert, check }) {
  await p.addInitScript(() => {
    Object.defineProperty(window, "LanguageModel", {
      value: undefined,
      writable: true,
      configurable: true,
    });
  });
  await go("/studio");
  await p.getByRole("searchbox", { name: "Find a tool" }).fill("grammar");
  await p.locator("a.tool").filter({ hasText: "Sensei" }).click();
  await choose("permission");
  await txt("Ask permission with てもいいですか").waitFor();
  await choose("Test myself");
  await choose("いいですか");
  await p.getByText(/Correct. とっても/).waitFor();
  await check();
  await choose("Device AI");
  await choose("Use offline lessons");
  await check();
  await choose("My mistakes");
  await txt("What to revisit").waitFor();
  await go("/learn");
  await p.getByLabel("Search lessons").fill("AI tutor");
  await txt("Sensei").click();
  await p.waitForURL(/tool=sensei/);
  await go("/studio?tool=sensei");
  await p.evaluate(() => {
    window.LanguageModel = {
      availability: async () => "available",
      create: async (options) => ({
        prompt: async (input) => {
          window.promptBody = JSON.parse(input);
          return "Japanese example for testing";
        },
        destroy: () => {
          window.didDestroy = true;
        },
      }),
    };
  });
  await choose("Device AI");
  await p.getByLabel("Your message").fill("How do I ask for permission?");
  await choose("Ask on device");
  await txt("Japanese example for testing").waitFor();
  assert.ok(
    await p.evaluate(
      () =>
        window.didDestroy &&
        window.promptBody.lessons[0].topic.includes("permission"),
    ),
  );
  await choose("Clear chat");
  assert.equal(await txt("Japanese example for testing").count(), 0);
  await check();
}
