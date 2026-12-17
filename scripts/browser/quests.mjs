export default async function quests({ go, p, choose, txt, check }) {
  await go("/studio?tool=challenges");
  await choose("Start daily challenge");
  await p.locator(".choices button").first().click();
  await choose("Save and exit");
  await p.reload();
  await choose("Resume daily challenge");
  await txt("2 / 5").waitFor();
  await check();
  for (let i = 2; i <= 5; i++) {
    await p.locator(".choices button").first().click();
    await choose(i === 5 ? "See results" : "Next");
  }
  await txt("Download results").waitFor();
  await choose("All challenges");
  await choose("Review daily challenge");
  await choose("All challenges");
  await choose("Start weekly challenge");
  await txt("1 / 12").waitFor();
  await choose("Save and exit");
  await choose("Practice around town");
  await p.locator(".choices button").last().click();
  await choose("Next");
  await check();
  await choose("End round");
  await p.clock.install();
  await choose("60-second sprint");
  await p.locator(".choices button").last().click();
  await p.getByText(/2 \/ 170/).waitFor();
  await p.clock.fastForward(61000);
  await txt("Time’s up").waitFor();
  await check();
}
