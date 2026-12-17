export default async function transfer({
  go,
  p,
  txt,
  choose,
  btn,
  check,
  assert,
  fs,
}) {
  await go("/settings");
  await txt("Open browser backup ›").click();
  await txt("On this browser").waitFor();
  await check();
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    choose("Download browser backup"),
  ]);
  const bytes = fs.readFileSync(await file.path());
  const parsed = JSON.parse(bytes.toString());
  assert.ok(parsed.study.attempts.length > 0);
  assert.ok(parsed.studio.entries.length > 0);
  assert.ok(parsed.studio.cards.length > 0);
  // Only this test server's new isolated Playwright browser is cleared.
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await txt("0 journal entries").waitFor();
  const upload = async (buffer) =>
    p.locator('input[type="file"]').setInputFiles({
      name: "test.json",
      mimeType: "application/json",
      buffer,
    });
  await upload(Buffer.from('{"schemaVersion":3}'));
  await p.getByRole("alert").waitFor();
  assert.ok(!(await btn("Merge backup").count()));
  for (let i = 0; i < 2; i++) {
    await upload(bytes);
    await txt("File contents").waitFor();
    await choose("Merge backup");
    await p
      .getByText(/Backup merged/)
      .first()
      .waitFor();
    await check();
  }
  await p.reload();
  await txt(parsed.study.attempts.length + " answers").waitFor();
  await txt(parsed.studio.cards.length + " custom cards").waitFor();
  await go("/studio?tool=journal");
  await p.getByText(/Wednesday · /).waitFor();
}
