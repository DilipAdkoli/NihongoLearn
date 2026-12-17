export default async function reader({ go, p, txt, choose, assert, check }) {
  await go("/studio?tool=reader");
  await txt("Add text or subtitles").waitFor();
  await check();
  await p
    .getByRole("combobox", { name: "Bookshelf" })
    .selectOption("message-from-a-friend");
  await p.locator(".lookup").filter({ hasText: "行った" }).click();
  await p
    .getByText(/行く · いく/)
    .first()
    .waitFor();
  await choose("Save to Reading");
  await choose("Close lookup");
  await choose("Next ›");
  await p.getByLabel("Reading notes").fill("Review later");
  await p.reload();
  await txt("Line 2 of 3").waitFor();
  assert.equal(
    await p.getByLabel("Reading notes").inputValue(),
    "Review later",
  );
  await check();
  await txt("Add text or subtitles").click();
  await p
    .getByLabel("Japanese text", { exact: true })
    .fill("日本語を勉強します。明日も読みます。");
  await choose("Add to shelf");
  await txt("Line 1 of 2").waitFor();
  await choose("Try dictation");
  await p.getByLabel("Write what you hear").fill("日本語を勉強します");
  await choose("Check transcript");
  await txt("Matches the transcript").waitFor();
  await check();
  await choose("Read line");
  await txt("Add text or subtitles").click();
  await p.locator('input[accept*=".vtt"]').setInputFiles({
    name: "study.srt",
    mimeType: "text/plain",
    buffer: Buffer.from(
      "1\n00:00:00,000 --> 00:00:01,000\n今日は！\n\n2\n00:00:01,000 --> 00:00:02,000\n明日",
    ),
  });
  await txt("Caption 1 of 2").waitFor();
  await check();
  const wav = Buffer.alloc(48044);
  wav.write("RIFF");
  wav.writeUInt32LE(48036, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(48000, 40);
  await p
    .locator('input[accept*="video"]')
    .setInputFiles({ name: "local.wav", mimeType: "audio/wav", buffer: wav });
  await choose("Loop line");
  await p.waitForFunction(
    () => document.querySelector("video")?.currentTime > 0.4,
  );
  await p.waitForTimeout(1100);
  await txt("Caption 1 of 2").waitFor();
  await choose("Loop line");
  await txt("Caption 2 of 2").waitFor();
  await choose("Close media");
  await choose("Remove from shelf");
  await choose("Remove text");
  await check();
}
