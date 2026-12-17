export default async function memory({
  go,
  p,
  choose,
  txt,
  check,
  fs,
  assert,
}) {
  await go("/progress");
  await p.getByRole("link", { name: /Memory report and recall/ }).click();
  await txt("Recall after a day or more").waitFor();
  await p
    .getByRole("combobox", { name: "Study skill" })
    .selectOption("Conjugation");
  await p.getByRole("combobox", { name: "Results period" }).selectOption("7");
  await txt("Seven-day recall forecast").waitFor();
  await p.getByText(/% estimated recall/).waitFor();
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    choose("Download results CSV"),
  ]);
  const rows = fs.readFileSync(await file.path(), "utf8");
  assert.match(rows, /7 days,Conjugation,Recall,1,2/);
  assert.ok(!rows.includes("のんだ"));
  await check();
  await p.setViewportSize({ width: 320, height: 700 });
  await check();
  await p.getByRole("link", { name: "Practice Conjugation" }).click();
  await p.waitForURL(/tool=forms/);
}
