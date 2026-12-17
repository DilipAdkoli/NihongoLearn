export default async function voice({
  go,
  p,
  txt,
  choose,
  btn,
  check,
  assert,
}) {
  await go("/studio?tool=voice");
  await p.getByText(/2 morae/).waitFor();
  await choose("Next phrase");
  await p.getByText(/3 morae/).waitFor();
  await p.getByLabel("Listen at 75% speed").check();
  const audio = p.locator("audio").first();
  await audio.evaluate((a) => a.play());
  assert.equal(await audio.evaluate((a) => a.playbackRate), 0.75);
  await audio.evaluate((a) => a.pause());
  await choose("Follow the beats");
  await p.locator(".mora.current").first().waitFor();
  await check();
  await choose("Record my voice");
  await btn("Stop recording").waitFor();
  await p.waitForTimeout(1250);
  await choose("Stop recording");
  await choose("Compare timing and pitch");
  await p.getByRole("img", { name: /Example volume/ }).waitFor();
  await p.getByRole("img", { name: /Your recording volume/ }).waitFor();
  await check();
  await choose("Needs another try");
  await p.reload();
  await choose("Retry きって");
  await p.getByText(/3 morae/).waitFor();
  await choose("Confident");
  await txt("Self-rating saved.").waitFor();
  await check();
}
