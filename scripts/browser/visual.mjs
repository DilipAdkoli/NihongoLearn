export default async function visual({ go, p, check }) {
  for (const [width, height] of [
    [320, 700],
    [390, 844],
    [1360, 870],
  ]) {
    await p.setViewportSize({ width, height });
    for (const path of ["/", "/studio", "/studio?tool=reader"]) {
      await go(path);
      if (path === "/")
        await p.getByRole("navigation", { name: "Study shortcuts" }).waitFor();
      if (path === "/studio")
        await p.getByRole("searchbox", { name: "Find a tool" }).waitFor();
      await p.evaluate(() => document.fonts.ready);
      if (path.includes("reader"))
        await p.getByText("Add text or subtitles", { exact: true }).waitFor();
      await check();
    }
  }
}
