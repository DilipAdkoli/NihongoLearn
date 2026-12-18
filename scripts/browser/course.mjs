export default async function course({
  go,
  p,
  choose,
  txt,
  check,
  assert,
  fs,
}) {
  const corpus = JSON.parse(
    fs.readFileSync("dist/reference/course.json", "utf-8"),
  );
  const ids = new Set(),
    lines = new Set();
  for (const { words, examples } of Object.values(corpus)) {
    assert.ok(words.length > 500 && examples.length > 200);
    for (const [id, word, kana, meaning] of words) {
      assert.ok(id && word && kana && meaning && !ids.has(id));
      ids.add(id);
    }
    for (const [id, jp, en, target, credit] of examples) {
      assert.ok(
        id &&
          jp.includes(target) &&
          en &&
          credit.includes("#" + id) &&
          !lines.has(id),
      );
      lines.add(id);
    }
  }
  assert.equal(ids.size, 22346);
  assert.equal(lines.size, 15126);
  await go("/studio?tool=path&band=N5");
  await txt("Open N5 course").click();
  await choose("Fill the gaps");
  await choose("Hint");
  await choose("Show answer");
  await choose("Next pattern");
  await choose("Back to course");
  await txt("Fix mistakes · 1").waitFor();
  await check();
  await go("/studio?tool=revision");
  await txt("1 mistakes").waitFor();
  await go("/studio?tool=course&area=Words&band=N5");
  await p.getByLabel("Search this section").fill("学校");
  await txt("学校").first().waitFor();
  await check();
  await choose("N1");
  await choose("Sentences · 0/7567");
  await p
    .getByText(/Tatoeba #/)
    .first()
    .waitFor();
  await choose("Listening round");
  await choose("Start 10 cards");
  await txt("Sentence credits · Tatoeba").waitFor();
  await check();
  await go("/studio?tool=course&band=N4&area=Kanji");
  await txt("Trace character").first().waitFor();
  await check();
}
