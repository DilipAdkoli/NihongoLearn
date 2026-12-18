export default async function lookup({ go, p, txt, choose, assert, check }) {
  await go("/studio?tool=journal");
  const journal = p.getByLabel("Write in Japanese");
  await journal.fill("学校へ行きました。");
  await journal.evaluate((e) => e.setSelectionRange(0, 2));
  await choose("Quick dictionary");
  const modal = p.getByRole("dialog", { name: "Quick dictionary" });
  const input = modal.getByRole("searchbox");
  await input.waitFor();
  assert.equal(await input.inputValue(), "学校");
  await modal.getByText("がっこう", { exact: true }).first().waitFor();
  await modal.getByRole("button", { name: "Save to My words" }).first().click();
  await modal.getByText("Saved to My words").first().waitFor();
  await p.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
  assert.equal(await journal.inputValue(), "学校へ行きました。");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  await p.keyboard.press("/");
  await input.fill("nonda");
  await modal.getByText("のんだ · Plain past").waitFor();
  await modal.getByText("飲む", { exact: true }).first().waitFor();
  // Closing then reopening in one turn leaves a native close event in the queue.
  await modal.evaluate(async (element) => {
    const closed = new Promise((resolve) =>
      element.addEventListener("close", resolve, { once: true }),
    );
    element.close();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "/" }));
    await closed;
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  });
  await input.fill("gakkou");
  await modal.getByText("学校", { exact: true }).first().waitFor();
  await p.setViewportSize({ width: 320, height: 700 });
  await check();
  await choose("Close");
  await p.context().setOffline(false);
  await go("/studio?tool=words");
  await p.getByLabel("Search Japanese, kana or English").fill("gakkou");
  await p.locator("summary").filter({ hasText: "がっこう" }).first().click();
  await txt("Saved to My words").first().waitFor();
  await check();
}
