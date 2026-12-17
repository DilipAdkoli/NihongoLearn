export default async function tools({ go, p, choose, txt, check }) {
  await go("/");
  await p.getByRole("tab", { name: "Tools", exact: true }).click();
  await txt("Kanji explorer").first().click();
  await p.getByLabel("Find kanji").fill("水");
  await p.locator("svg.ink").waitFor();
  await check();
  await choose("Animate");
  await choose("Pause");
  await choose("Hide guide");
  const board = p.locator(".ink");
  await board.scrollIntoViewIfNeeded();
  const r = await board.boundingBox();
  await p.mouse.move(r.x + 70, r.y + 65);
  await p.mouse.down();
  await p.mouse.move(r.x + 120, r.y + 115, { steps: 10 });
  await p.mouse.up();
  await choose("Check strokes");
  await p.getByRole("status").first().waitFor();
  await choose("Save to Kanji");
  await txt("Saved to Kanji").waitFor();
  await go("/studio?tool=words");
  await p.getByLabel("Search Japanese, kana or English").fill("学校");
  await p.locator("summary").filter({ hasText: "がっこう" }).first().click();
  await choose("Save to My words");
  await check();
  await go("/studio?tool=decks");
  await p.getByText("Import a deck", { exact: true }).click();
  await p
    .getByLabel("Tab-separated cards")
    .fill("水\tみず\twater\n犬\tいぬ\tdog");
  await choose("Import cards");
  await p.getByText(/2 added/).waitFor();
  await check();
  await p.reload();
  await choose("Practice deck");
  await choose("Choose");
  await choose("Start 3 cards");
  for (let i = 0; i < 3; i++) {
    await p.locator(".choices button").first().click();
    await choose(i === 2 ? "See results" : "Next card");
  }
  await txt("Round complete").waitFor();
  await choose("Finish");
  await choose("Practice deck");
  await choose("Match");
  await choose("Start 3 cards");
  for (const [a, b] of [
    ["学校", "school"],
    ["水", "water"],
    ["犬", "dog"],
  ]) {
    await choose(a);
    await p.locator(".pair button").filter({ hasText: b }).first().click();
  }
  await txt("Round complete").waitFor();
  await p.setViewportSize({ width: 1280, height: 850 });
  await go("/studio");
  await txt("Kanji explorer").first().waitFor();
  await check();
  await p.setViewportSize({ width: 390, height: 844 });
}
