export default async function particles({ go, p, txt, choose, check }) {
  await go("/learn");
  await choose("Start particle practice");
  await choose("に");
  await p.getByText(/Use で/).waitFor();
  await check();
  await go("/daily-plan");
  await p.getByText("Review particles", { exact: true }).waitFor();
  await go("/mistakes");
  await txt("Particles (1)").waitFor();
  await p
    .getByRole("link", { name: /Practice this skill/ })
    .first()
    .click();
  await p.getByLabel("Missing particle (kana or romaji)").fill("de");
  await choose("Check answer");
  await choose("See results");
  await p.getByText("Back to the mistake journal").click();
  await txt("All caught up").waitFor();
  await go("/dictionary");
  await txt("Read your own Japanese text").click();
  await p.locator("textarea").fill("みずをのみました。");
  await choose("Find words");
  await choose("のみました → 飲む");
  await p
    .getByText(/to drink/)
    .first()
    .waitFor();
  await check();
}
