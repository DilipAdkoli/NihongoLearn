export default async function guide({ go, p, choose, txt, check, assert, fs }) {
  const material = JSON.parse(
    fs.readFileSync("dist/reference/guide.json", "utf-8"),
  );
  assert.equal(
    Object.values(material.data).flatMap((v) => v.grammar).length,
    526,
  );
  await go("/");
  await txt("Japanese guide ›").click();
  await choose("Start chapter 1");
  await txt("Five vowel sounds").waitFor();
  await choose("Check yourself");
  await choose("あお");
  await txt("Correct").first().waitFor();
  await choose("Next lesson");
  await choose("Check yourself");
  await choose("I don’t know");
  await txt("Review this one").waitFor();
  await check();
  await p.reload();
  await choose("Continue chapter 1");
  await txt("Hiragana in rows").waitFor();
  await choose("Back to guide");
  await choose("N5");
  await choose("Grammar");
  await p.getByLabel("Search grammar").fill("〜は");
  await p.locator(".guide-item").first().click();
  await p.locator("ruby").first().waitFor();
  await choose("Save to Guide");
  await choose("Check yourself");
  await choose(material.data.N5.grammar[0].examples.at(-1).en);
  await txt("Correct").first().waitFor();
  await choose("Back to guide");
  await choose("Words");
  await p.getByLabel("Search words").fill("私");
  await p.locator(".guide-item").first().click();
  await choose("Check yourself");
  await choose("Type the reading");
  await p.getByLabel("Reading in kana").fill("わたし");
  await choose("Check reading");
  await txt("Correct").first().waitFor();
  await check();
  await choose("Back to guide");
  await choose("Fill in the word");
  await p.locator(".guide-item").first().click();
  await choose("Word hint");
  await p.getByLabel("Missing word in Japanese").fill("わたくし");
  await choose("Check word");
  await txt("Correct").first().waitFor();
  await choose("Back to guide");
  await choose("Kanji");
  await p.locator(".guide-item").first().click();
  await txt("In words").waitFor();
  await check();
  await choose("Back to guide");
  await choose("N1");
  await choose("Reading");
  await p.locator(".guide-item").first().click();
  await choose(
    "An unused option can influence whether an activity takes place",
  );
  await txt("Correct").first().waitFor();
  await txt("Summary and vocabulary").click();
  await check();
  await choose("Next lesson");
  await choose("Back to guide");
  await choose("Listening");
  await p.locator(".guide-item").first().click();
  assert.equal(await p.locator(".inset.jp").count(), 0);
  await choose("Show transcript");
  await p.locator(".inset.jp").waitFor();
  await check();
  await choose("Back to guide");
  await choose("Audio sentences");
  await choose("Random quiz · 10");
  await choose("I don’t know");
  await p
    .getByText(/Contributors/)
    .first()
    .waitFor();
  await choose("Back to guide");
  await choose("Audiobooks");
  await choose("Next chapter");
  assert.match(await p.locator("audio").getAttribute("src"), /kokoro_002/);
  await check();
  await go("/studio?tool=revision");
  await txt("2 mistakes").waitFor();
  await go("/studio?tool=exam&band=N1");
  await choose("Paper A (42)");
  await p.locator(".choices button").first().click();
  await choose("Next question");
  await p.reload();
  await p.getByText(/Question 2 of 42/).waitFor();
  await choose("Finish test");
  await choose("Submit test");
  await txt("Back to tests").waitFor();
  await check();
  await go("/settings");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.context().setOffline(true);
  await go("/studio?tool=guide");
  await choose("Grammar");
  await p.getByLabel("Search grammar").fill("がてら");
  await p.locator(".guide-item").first().click();
  await txt("〜がてら").first().waitFor();
  await check();
  await p.context().setOffline(false);
}
