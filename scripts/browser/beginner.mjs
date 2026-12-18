export default async function beginner({ go, p, txt, choose, assert, check }) {
  await go("/");
  await txt("Available offline").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  const vowels = { a: "あ", i: "い", u: "う", e: "え", o: "お" };
  try {
    await choose("Start lesson");
    for (let i = 1; i <= 5; i++) {
      await txt(i + " of 5").waitFor();
      await choose(i === 5 ? "Start practice" : "Next kana");
    }
    for (let i = 1; i <= 10; i++) {
      await txt(i + " of 10").waitFor();
      if (i <= 5) {
        const sound = await p.getByText(/^[aiueo]$/).innerText();
        await choose(vowels[sound]);
      } else {
        const letter = await p.getByText(/^[あいうえお]$/).innerText();
        const answer = Object.keys(vowels).find((k) => vowels[k] === letter);
        assert.ok(answer);
        await p
          .getByRole("textbox", { name: "Your answer in romaji" })
          .fill(answer);
      }
      await choose("Check answer");
      await txt("Correct!").waitFor();
      await choose(i === 10 ? "See results" : "Next question");
    }
    await txt("SESSION SUMMARY").waitFor();
    await choose("View progress");
    await p.waitForURL(/\/progress/);
    await go("/");
    await txt("The K row").waitFor();
    await p.reload();
    await txt("The K row").waitFor();
    await check();
  } finally {
    await p.context().setOffline(false);
  }
}
