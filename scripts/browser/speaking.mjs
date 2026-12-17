export default async function speaking({
  go,
  p,
  txt,
  choose,
  btn,
  check,
  assert,
}) {
  await go("/studio?tool=speak");
  await choose("Type");
  await choose("Start conversation");
  await p.getByLabel("Type the model reply").fill("hajimemashite");
  await choose("Convert to kana · はじめまして");
  await choose("Compare reply");
  await txt("Matches the model").waitFor();
  await choose("Continue");
  await choose("Show model");
  await choose("Continue");
  await txt("1 of 2 matched").waitFor();
  await choose("Practice misses");
  await check();
  await choose("Leave");
  await p.getByRole("combobox", { name: "Situation" }).selectOption("checkin");
  await choose("Speak");
  await choose("Start conversation");
  await choose("Record reply");
  await btn("Stop recording").waitFor();
  await p.waitForTimeout(600);
  await choose("Stop recording");
  await p.locator("audio").waitFor();
  await choose("Discard recording");
  await choose("Compare with model");
  await choose("I said it");
  await choose("Save to Roleplay");
  await choose("Continue");
  await check();
  await go("/studio?tool=journal");
  await p
    .getByRole("combobox", { name: "Writing prompt" })
    .selectOption({ label: "My morning" });
  await p.getByLabel("Write in Japanese").fill("gakkou");
  await choose("Convert to kana · がっこう");
  await p.reload();
  await p.getByLabel("Write in Japanese").waitFor();
  assert.equal(
    await p.getByLabel("Write in Japanese").inputValue(),
    "がっこう",
  );
  await p.getByLabel("Write in Japanese").fill("学校に行きます。");
  await choose("Manuscript grid");
  await txt("Kana keyboard helper").click();
  await p.getByLabel("Convert text").fill("Neko");
  await choose("Insert katakana");
  await choose("Save entry");
  await p.getByText(/学校に行きます。ネコ · /).click();
  await choose("Edit entry");
  await p.getByLabel("Title", { exact: true }).fill("Wednesday");
  await choose("Update entry");
  await p.reload();
  await p.getByText(/Wednesday · /).click();
  await check();
}
