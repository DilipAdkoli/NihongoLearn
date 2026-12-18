export default async function directory({ go, p, choose, txt, check, assert }) {
  await go("/studio");
  await choose("Favorites (0)");
  await txt("Your favorite tools").waitFor();
  await choose("Show all tools");
  await p.getByLabel("Filter by activity").selectOption("Read & speak");
  await choose("Add to favorites · Story library");
  await choose("Favorites (1)");
  assert.equal(await p.locator("a.tool").count(), 1);
  await p.getByRole("link", { name: "Story library", exact: true }).click();
  await txt("Read today’s story").waitFor();
  await go("/");
  const links = p
    .getByRole("navigation", { name: "Study shortcuts" })
    .getByRole("link");
  await links.first().waitFor();
  assert.equal(await links.count(), 2);
  await links.last().click();
  await choose("Remove from favorites · Story library");
  await p.reload();
  await p
    .getByRole("button", { name: "Add to favorites · Story library" })
    .waitFor();
  await check();
}
