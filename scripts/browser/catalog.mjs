export default async function catalog({ go, p, txt, check, assert }) {
  await go("/settings");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.getByLabel("Dark theme").click();
  await p.waitForFunction(
    () => document.documentElement.style.colorScheme === "dark",
  );
  await p.setViewportSize({ width: 360, height: 796 });
  await p.context().setOffline(true);
  await go("/studio");
  await p.locator("a.tool").first().waitFor();
  const catalog = await p
    .locator("a.tool")
    .evaluateAll((links) =>
      links.map((a) => [a.getAttribute("href"), a.getAttribute("aria-label")]),
    );
  assert.equal(catalog.length, 23);
  for (const [route, title] of catalog) {
    await go(route);
    await p
      .getByRole("heading", { name: title, exact: true, level: 1 })
      .waitFor();
    await p.locator("main.nl[data-dark=true]").waitFor();
    await p.waitForFunction(
      () => document.querySelector("main.nl")?.innerText.length > 70,
    );
    await check();
    console.log(title);
  }
  await go("/settings");
  await p.getByLabel("Dark theme").click();
  await p.waitForFunction(
    () => document.documentElement.style.colorScheme === "light",
  );
  await p.context().setOffline(false);
}
