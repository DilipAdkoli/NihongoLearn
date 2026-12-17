export default async function workshop({
  go,
  p,
  txt,
  choose,
  check,
  assert,
  fs,
}) {
  await go("/studio?tool=workshop");
  await choose("Create lesson");
  for (const [label, value] of [
    ["Lesson title", "At the station"],
    ["Japanese example", "駅"],
    ["Question", "What is the reading?"],
    ["Correct answer", "えき"],
    ["Alternative 1", "やま"],
    ["Alternative 2", "やま"],
    ["Why it’s correct", "駅 means station."],
  ])
    await p.getByLabel(label, { exact: true }).fill(value);
  await choose("Add question");
  await p.getByRole("alert").waitFor();
  await p.getByLabel("Alternative 2").fill("みず");
  await choose("Add question");
  await choose("Save lesson");
  await choose("Start lesson");
  await choose("やま");
  await choose("See results");
  await choose("Practice misses");
  await choose("えき");
  await choose("See results");
  await choose("My lessons");
  await check();
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    choose("Download lesson"),
  ]);
  const buffer = fs.readFileSync(await file.path());
  assert.equal(JSON.parse(buffer).lesson.items.length, 1);
  assert.ok(!buffer.toString().includes("attempts"));
  await choose("Remove lesson");
  await choose("Confirm removal");
  await p.getByLabel("Import a lesson").setInputFiles({
    name: "lesson.json",
    mimeType: "application/json",
    buffer,
  });
  await choose("Import a copy");
  await txt("At the station").waitFor();
  await p.reload();
  await choose("Edit lesson");
  await p.getByLabel("Teaching notes").fill("First lesson.");
  await choose("Save lesson");
  await txt("Version 2").waitFor();
  await check();
}
