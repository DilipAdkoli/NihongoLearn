export default async function exam({ go, p, choose, check, txt }) {
  await go("/studio?tool=exam");
  await choose("N4");
  await p.getByRole("combobox", { name: "Section" }).selectOption("Grammar");
  await p.getByRole("combobox", { name: "Time limit" }).selectOption("5");
  await choose("Start N4 test (5)");
  await p.locator(".choices button").first().click();
  await choose("Flag for later");
  await choose("Next question");
  await p.reload();
  await p.getByText(/Question 2 of 5/).waitFor();
  await p.getByText(/4 unanswered · 1 flagged/).waitFor();
  await check();
  await choose("Finish test");
  await choose("Submit test");
  await p
    .getByText(/correct$/)
    .first()
    .waitFor();
  await p
    .getByText(/Retry missed/)
    .first()
    .click();
  await txt("Finish test").waitFor();
  await choose("Finish test");
  await choose("Submit test");
  await choose("Back to tests");
  await choose("N1");
  await choose("Practice listening");
  await choose("Use transcript");
  await p.locator(".inset.jp").waitFor();
  await check();
  await choose("Finish test");
  await choose("Submit test");
  await p.getByText(/Used a transcript/).waitFor();
  await choose("Back to tests");
  await choose("Placement check (10)");
  await choose("Finish test");
  await choose("Submit test");
  await p.getByText(/Suggested practice band/).waitFor();
  await check();
  await choose("Back to tests");
  await choose("N4");
  await p.getByRole("combobox", { name: "Section" }).selectOption("Grammar");
  await p.getByRole("combobox", { name: "Time limit" }).selectOption("5");
  await choose("Start N4 test (5)");
  await p.evaluate(() => {
    const key = "nihongolearn:studio:1:paper";
    const v = JSON.parse(localStorage.getItem(key));
    v.deadline = Date.now() - 2000;
    localStorage.setItem(key, JSON.stringify(v));
  });
  await p.reload();
  await txt("Back to tests").waitFor();
  await check();
}
