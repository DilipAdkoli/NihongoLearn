export default async function paths({ go, p, choose, txt, check }) {
  await go("/studio?tool=path");
  await choose("N5");
  await choose("Build the sentence");
  for (const token of ["図書館で", "日本語を", "勉強します。"])
    await choose(token);
  await choose("Check sentence");
  await txt("Matches the model").waitFor();
  await txt("1 / 41 correct").waitFor();
  await choose("Type from memory");
  await p.getByLabel("Your Japanese sentence").fill("wrong");
  await choose("Check sentence");
  await txt("Compare with the model").waitFor();
  await choose("Next unit");
  await txt("〜ませんでした").waitFor();
  await choose("N2");
  await choose("Practice 4 words");
  await choose("Start 4 cards");
  await check();
  await go("/studio?tool=path&band=N1");
  await choose("View study record");
  await txt("Print record").waitFor();
  await check();
  await choose("Back to path");
  await p.getByRole("link", { name: "Read a N1 passage" }).click();
  await p.waitForFunction(() =>
    document.querySelector(".nl select")?.value?.startsWith("exam:N1:"),
  );
  await check();
}
