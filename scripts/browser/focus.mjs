export default async function focus({ go, p, choose, txt, assert, check, fs }) {
  await go("/studio?tool=plan");
  await p.getByRole("combobox", { name: "Study length" }).selectOption("25");
  await choose("Start focus timer");
  await choose("Pause timer");
  const value = await p.getByRole("timer").innerText();
  await p.reload();
  await p.getByRole("timer").waitFor();
  assert.equal(await p.getByRole("timer").innerText(), value);
  await choose("Resume timer");
  await go("/learn");
  await p.getByRole("link", { name: "Open focus timer" }).click();
  await choose("Start 5-minute break");
  await check();
  await p.setViewportSize({ width: 320, height: 700 });
  await check();
  await p.setViewportSize({ width: 390, height: 844 });
  await choose("End timer");
  await txt("Calendar reminder").click();
  await p.getByLabel("Monday to Friday only").check();
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    choose("Download calendar file"),
  ]);
  assert.match(
    fs.readFileSync(await file.path(), "utf-8"),
    /RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR/,
  );
}
