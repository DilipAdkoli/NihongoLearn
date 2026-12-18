import scan from "./ocr.mjs";
export default async function downloads(ctx) {
  const { go, p, txt, choose, check } = ctx;
  await go("/settings");
  await txt("Manage offline downloads ›").click();
  await txt("0 of 7 files saved").waitFor({ timeout: 30000 });
  await txt("Japanese guide · Saved").waitFor();
  await txt("Dictionary · Saved").waitFor();
  await txt("Kanji and stroke guides · Saved").waitFor();
  await p.getByText(/Bundled audio · [1-9]\d+ clips/).waitFor();
  await choose("Download offline scanner");
  await txt("7 of 7 files saved").waitFor({ timeout: 40000 });
  await check();
  // Both orientations must work before a single online scan has been made.
  await p.context().setOffline(true);
  try {
    await scan(ctx);
  } finally {
    await p.context().setOffline(false);
  }
  await go("/studio?tool=offline");
  await choose("Remove scanner download");
  await choose("Keep files");
  await txt("7 of 7 files saved").waitFor();
  await choose("Remove scanner download");
  await choose("Confirm removal");
  await txt("0 of 7 files saved").waitFor();
  await p.context().setOffline(true);
  try {
    await go("/studio?tool=reader");
    await txt("Line 1 of 1").waitFor();
    await txt("Read the full text").click();
    await p
      .locator("p.preserve")
      .filter({ hasText: /日本語/ })
      .first()
      .waitFor();
    await check();
  } finally {
    await p.context().setOffline(false);
  }
}
