export default async function forms({ go, p, choose, txt, check }) {
  await go("/studio?tool=forms");
  await p.getByRole("searchbox").fill("飲んだ");
  await p.getByRole("combobox", { name: "Practice form" }).selectOption("past");
  await choose("Practice 1 form");
  await p.getByRole("textbox").fill("のんだ");
  await choose("Check form");
  await txt("Correct").waitFor();
  await choose("Save to Conjugation");
  await choose("See score");
  await txt("1 of 1 correct").waitFor();
  await check();
  await choose("Reference");
  await p.getByRole("searchbox").fill("きれい");
  await choose("Practice 1 form");
  await choose("Show answer");
  await p
    .getByText(/きれいだった/)
    .first()
    .waitFor();
  await choose("See score");
  await choose("Practice misses");
  await check();
}
