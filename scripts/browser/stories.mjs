export default async function stories({ p, go, txt, check, choose, assert }) {
  await go("/studio?tool=stories");
  await choose("Read gaming story");
  await choose("Try 7 questions");
  await choose("Play alone");
  await txt("Answer · Stay with the team").waitFor();
  await choose("Next");
  await p.locator(".choices button").first().click();
  await choose("End round");
  await choose("Practice 6 words");
  await txt("Start 6 cards").waitFor();
  await choose("Back");
  await p.getByRole("link", { name: "Read with furigana" }).click();
  await txt("Line 1 of 4").waitFor();
  assert.equal(
    await p.getByRole("combobox", { name: "Bookshelf" }).inputValue(),
    "topic:game",
  );
  await choose("Stay with the team");
  await p.getByText(/Correct. 仲間/).waitFor();
  await check();
  await p.getByRole("link", { name: "Story vocabulary and quiz" }).click();
  await choose("Save to Gaming");
  await txt("Saved to Gaming").waitFor();
  await choose("All topics");
  await txt("Read today’s story").waitFor();
  await p.reload();
  await txt("Read today’s story").waitFor();
  await check();
}
