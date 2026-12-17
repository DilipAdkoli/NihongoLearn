export default async function finder({
  go,
  p,
  txt,
  choose,
  btn,
  check,
  assert,
}) {
  await go("/studio?tool=kanji");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  await choose("Find by drawing or component");
  await choose("Components");
  await choose("日 sun");
  await choose("月 moon or flesh");
  await choose("Open 明");
  assert.equal(await p.getByLabel("Find kanji").inputValue(), "明");
  await choose("Find by drawing or component");
  const pad = p.getByRole("img", { name: "Draw a kanji to find it" });
  await pad.scrollIntoViewIfNeeded();
  const rect = await pad.boundingBox();
  for (const [x, y, end] of [
    [25, 22, 84],
    [31, 55, 80],
    [12, 87, 98],
  ]) {
    await p.mouse.move(
      rect.x + (x * rect.width) / 109,
      rect.y + (y * rect.height) / 109,
    );
    await p.mouse.down();
    await p.mouse.move(
      rect.x + (end * rect.width) / 109,
      rect.y + ((y - 3) * rect.height) / 109,
      { steps: 8 },
    );
    await p.mouse.up();
  }
  await choose("Find by shape");
  await txt("Closest shapes").waitFor();
  assert.equal(
    await p
      .getByRole("button", { name: /^Open ./ })
      .first()
      .getAttribute("aria-label"),
    "Open 三",
  );
  await choose("Undo stroke");
  await p.getByLabel("Include one stroke more or fewer").check();
  await choose("Find by shape");
  await btn("Open 三").waitFor();
  await choose("Open 三");
  assert.equal(await p.getByLabel("Find kanji").inputValue(), "三");
  await check();
  await p.context().setOffline(false);
}
