export default async function revision({ go, p, txt, choose, check }) {
  await go("/studio?tool=forms");
  await p.getByRole("searchbox").fill("飲んだ");
  await p.getByRole("combobox", { name: "Practice form" }).selectOption("past");
  await choose("Practice 1 form");
  await p.getByRole("textbox").fill("のむ");
  await choose("Check form");
  await txt("Compare the form").waitFor();
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  await go("/mistakes");
  await txt("Review mistakes from study tools ›").click();
  await choose("Review 1 now");
  await p.getByLabel("Your answer").fill("のんだ");
  await choose("Check answer");
  await txt("Correct").waitFor();
  await choose("Continue");
  await choose("Back to my list");
  await txt("0 mistakes").waitFor();
  await txt("1 later").waitFor();
  await check();
  await p.reload();
  await txt("1 later").waitFor();
  await txt("See previous answer").click();
  await txt("You answered · のんだ").waitFor();
  await go("/review");
  await p
    .getByRole("link", { name: /Review study tools/ })
    .first()
    .click();
  await txt("Study tool review").waitFor();
  await p.context().setOffline(false);
}
