export default async function offline({ go, p, txt, choose, check }) {
  await go("/studio");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  try {
    await go("/studio?tool=words&q=電車");
    await p.getByRole("searchbox").waitFor();
    await p.getByText("電車", { exact: true }).first().waitFor();
    await check();
    await go("/studio?tool=kanji&q=山");
    await p.getByLabel("Find kanji").waitFor();
    await p.locator(".nl svg").first().waitFor();
    await check();
    await go("/studio?tool=path&band=N4");
    await txt("N4 path").waitFor();
    await choose("Type");
    await p
      .getByLabel("Your Japanese sentence")
      .fill("富士山に登ったことがあります");
    await choose("Check sentence");
    await txt("Matches the model").waitFor();
    await go("/studio?tool=reader");
    await txt("Add text or subtitles").waitFor();
    await check();
  } finally {
    await p.context().setOffline(false);
  }
}
