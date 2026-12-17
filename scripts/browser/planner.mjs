export default async function planner({ go, p, choose, check, txt }) {
  await go("/studio?tool=plan");
  await txt("Personalize this plan").waitFor();
  if (!(await p.getByPlaceholder("Learner").isVisible()))
    await txt("Personalize this plan").click();
  await p.getByPlaceholder("Learner").fill("Mika");
  await p.getByRole("combobox", { name: "Study focus" }).selectOption("Travel");
  await p.getByRole("combobox", { name: "Daily time" }).selectOption("20");
  await p.reload();
  await txt("Mika’s plan").waitFor();
  await txt("20 min").waitFor();
  await txt("Continue the travel path").waitFor();
  await choose("View weekly report");
  await check();
  await p.getByRole("link", { name: /Continue the travel path/ }).click();
  await p.waitForURL(/travel-path/);
}
