export default async function ocr({ go, p, txt, choose, check, assert, url }) {
  const out = [];
  p.on("request", (req) => {
    if (
      req.url().startsWith("http") &&
      (!req.url().startsWith(url) || req.method() !== "GET")
    )
      out.push(req.url().split("?")[0]);
  });
  const photo = async (vertical) => {
    const buffer = await p.evaluate((vertical) => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.canvas.width = vertical ? 180 : 1150;
      ctx.canvas.height = vertical ? 1150 : 180;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.fillStyle = "#000000";
      ctx.font = "82px 'Noto Sans CJK JP'";
      ctx.textBaseline = "middle";
      if (vertical)
        Array.from("日本語を勉強します").forEach((c, i) =>
          ctx.fillText(c, 48, 80 + 100 * i),
        );
      else ctx.fillText("日本語を勉強します", 48, 90);
      return ctx.canvas.toDataURL().split(",")[1];
    }, vertical);
    await p.getByLabel("Choose a photo").setInputFiles({
      name: "nihongo.png",
      mimeType: "image/png",
      buffer: Buffer.from(buffer, "base64"),
    });
    await p
      .getByRole("combobox", { name: "Text layout" })
      .selectOption({ label: vertical ? "Vertical Japanese" : "Single line" });
    await choose("Scan Japanese");
    await p.waitForFunction(
      () =>
        document.querySelector(".nl textarea").value ||
        document.querySelector(".nl [role=alert]"),
      null,
      { timeout: 33000 },
    );
    const scanned = await p.getByLabel("Japanese text").inputValue();
    assert.match(scanned, /日本語/);
    await check();
  };
  await go("/studio?tool=scan");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await photo(false);
  await choose("Save and read");
  await txt("Line 1 of 1").waitFor();
  await p.getByText("Scan a photo").click();
  await photo(true);
  await p.context().setOffline(true);
  try {
    await go("/studio?tool=scan");
    await photo(false);
  } finally {
    await p.context().setOffline(false);
  }
  assert.deepEqual(out, []);
}
