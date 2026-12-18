import { guideFor, intro } from "../../src/studio/guide.ts";
import { randomUUID } from "node:crypto";

export default async function history({
  p,
  go,
  choose,
  txt,
  check,
  assert,
  fs,
  url,
}) {
  p.setDefaultTimeout(45000);
  const corpus = JSON.parse(
    fs.readFileSync("dist/reference/guide.json", "utf8"),
  );
  const exercises = [
    intro,
    ...Object.keys(corpus.data).map((l) => guideFor(corpus, l)),
  ].flatMap((g) => [...g.lessons, ...g.gaps, ...g.audio]);
  assert.ok(exercises.length > 33000);
  const answers = exercises.map((q, i) => ({
    id: randomUUID(),
    kanaId: q.id,
    at: Date.now() - exercises.length + i,
    mode: q.audio ? "listening" : q.choices ? "recognition" : "recall",
    correct: true,
    answer: q.answer,
  }));
  await go("/studio?tool=backup");
  await p.evaluate(
    (a) =>
      localStorage.setItem(
        "nihongolearn:v1:attempt:" + a.id,
        JSON.stringify(a),
      ),
    answers[0],
  );
  await p.reload();
  await txt("1 answers").waitFor();
  const observer = await p.context().newPage();
  try {
    await observer.goto(url + "/studio?tool=backup");
    await observer.getByText("1 answers", { exact: true }).waitFor();
    const content = JSON.stringify({
      schemaVersion: 1,
      study: { seen: [], savedWords: [], attempts: answers },
    });
    await p.locator("input[type=file]").setInputFiles({
      name: "study.json",
      mimeType: "application/json",
      buffer: Buffer.from(content),
    });
    await choose("Merge backup");
    await p.getByText(/Backup merged/).waitFor();
    const label = answers.length + " answers";
    await observer
      .getByText(label, { exact: true })
      .waitFor({ timeout: 45000 });
    await p.reload();
    await txt(label).waitFor();
    await check();
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      choose("Download browser backup"),
    ]);
    const saved = JSON.parse(fs.readFileSync(await download.path(), "utf8"))
      .study.attempts;
    assert.equal(saved.length, answers.length);
    assert.equal(new Set(saved.map((a) => a.id)).size, answers.length);
    assert.deepEqual(
      saved.find((a) => a.id === answers[0].id),
      answers[0],
    );
    assert.deepEqual(
      saved.find((a) => a.id === answers.at(-1).id),
      answers.at(-1),
    );
    assert.equal(
      await p.evaluate(
        () =>
          Object.keys(localStorage).filter((k) =>
            k.startsWith("nihongolearn:v1:attempt:"),
          ).length,
      ),
      1,
    );
    await go("/studio?tool=guide&band=N1");
    await txt("4,554 / 4,554 correct").waitFor();
    await choose("Study chapter 1");
    await choose("Check yourself");
    await choose("I don’t know");
    await txt("Review this one").waitFor();
    await p.reload();
    await txt("4,553 / 4,554 correct").waitFor();
    await observer
      .getByText(answers.length + 1 + " answers", { exact: true })
      .waitFor();
    await check();
    console.log(
      answers.length + " imported answers, plus a fresh attempt after reload.",
    );
  } finally {
    await observer.close();
  }
}
