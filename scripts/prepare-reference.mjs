import kanji from "kanji-data";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";

const output = "public/reference";
await mkdir(output, { recursive: true });
const characters = new Set(
  [1, 2, 3, 4, 5, 6, 8].flatMap((grade) => kanji.getGrade(grade)),
);
const bands = new Map();
for (let level = 5; level >= 1; level--) {
  for (const glyph of kanji.getJlpt(level)) {
    characters.add(glyph);
    bands.set(glyph, level);
  }
}
const index = [];
const words = new Map();
const diagrams = {};
for (const glyph of characters) {
  const item = kanji.get(glyph);
  const code = glyph.codePointAt(0).toString(16).padStart(5, "0");
  const svg = await readFile(
    "node_modules/@madcat/kanjivg/dist/main/" + code + ".svg",
    "utf8",
  ).catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return "";
  });
  const paths = Array.from(
    svg.matchAll(/<path[^>]*\sd="([^"]+)"/g),
    (match) => match[1],
  );
  if (paths.length) diagrams[glyph] = paths;
  index.push({
    glyph,
    grade: item.grade,
    level: bands.get(glyph) ?? null,
    strokes: item.stroke_count,
    on: item.on_readings,
    kun: item.kun_readings,
    meanings: item.meanings,
    rank: item.freq_mainichi_shinbun,
  });
  for (const word of kanji.getWords(glyph)) {
    for (const { written, pronounced, priorities } of word.variants) {
      if (!priorities?.some((key) => /^(ichi|news|spec|gai)[12]$/.test(key)))
        continue;
      const key = written + "|" + pronounced;
      // The source serializes senses alphabetically. Preserve alternatives and
      // put senses that agree with a single character's gloss first.
      const senses = word.meanings.map(({ glosses }) =>
        glosses.slice(0, 3).join(", "),
      );
      if (written === glyph) {
        const overlap = (sense) =>
          item.meanings.some((gloss) =>
            sense.toLowerCase().startsWith(gloss.toLowerCase()),
          );
        senses.sort((a, b) => Number(overlap(b)) - Number(overlap(a)));
      }
      const meaning = senses.join(" / ");
      if (!written || !pronounced || !meaning) continue;
      const previous = words.get(key);
      if (previous) {
        previous.meaning = [
          ...new Set([...previous.meaning.split(" / "), ...senses]),
        ].join(" / ");
      } else {
        words.set(key, {
          spelling: written,
          kana: pronounced,
          meaning,
          common: priorities.some(
            (v) => v.endsWith("1") && !v.startsWith("nf"),
          ),
        });
      }
    }
  }
}
index.sort(
  (a, b) => (a.grade ?? 99) - (b.grade ?? 99) || a.strokes - b.strokes,
);
const vocabulary = Array.from(words.values()).sort(
  (a, b) =>
    Number(b.common) - Number(a.common) ||
    a.spelling.length - b.spelling.length,
);
if (
  index.length < 2000 ||
  vocabulary.length < 5000 ||
  Object.keys(diagrams).length < 2000
)
  throw new Error("Incomplete browser reference data");
await writeFile(output + "/kanji.json", JSON.stringify(index));
await writeFile(output + "/words.json", JSON.stringify(vocabulary));
await writeFile(output + "/diagrams.json", JSON.stringify(diagrams));
await copyFile("node_modules/kanji-data/LICENSE", output + "/kanji-data.txt");
await copyFile("node_modules/@madcat/kanjivg/COPYING", output + "/kanjivg.txt");
console.log(
  "Prepared",
  index.length,
  "kanji,",
  Object.keys(diagrams).length,
  "stroke guides and",
  vocabulary.length,
  "word readings.",
);

// Serve OCR from the app's origin. The service worker caches just the runtime
// variant and language that a learner explicitly uses.
const ocr = output + "/ocr-v7";
await mkdir(ocr, { recursive: true });
for (const name of [
  "tesseract.min.js",
  "worker.min.js",
  "tesseract.min.js.LICENSE.txt",
  "worker.min.js.LICENSE.txt",
]) {
  await copyFile("node_modules/tesseract.js/dist/" + name, ocr + "/" + name);
}
for (const variant of ["", "-simd", "-relaxedsimd"]) {
  const name = "tesseract-core" + variant + "-lstm.wasm.js";
  await copyFile("node_modules/tesseract.js-core/" + name, ocr + "/" + name);
}
for (const language of ["jpn", "jpn_vert"]) {
  const file = language + ".traineddata.gz";
  await copyFile(
    "node_modules/@tesseract.js-data/" + language + "/4.0.0_best_int/" + file,
    ocr + "/" + file,
  );
}
await copyFile("node_modules/tesseract.js/LICENSE.md", ocr + "/license.txt");
await copyFile(
  "node_modules/tesseract.js-core/LICENSE",
  ocr + "/core-license.txt",
);
await copyFile(
  "node_modules/wanakana/LICENSE",
  output + "/wanakana-license.txt",
);
await copyFile("node_modules/zod/LICENSE", output + "/zod-license.txt");

import { buildCourse } from "./build-course.mjs";
await buildCourse(index, output);
import { buildGuide } from "./build-guide.mjs";
await buildGuide(output);

// WebLLM stays out of the initial app and is loaded only on request.
const models = output + "/llm-0.2.89";
await mkdir(models, { recursive: true });
await copyFile(
  "node_modules/@mlc-ai/web-llm/lib/index.js",
  models + "/runtime.js",
);
await copyFile("node_modules/@mlc-ai/web-llm/LICENSE", models + "/license.txt");
await writeFile(
  models + "/start.js",
  'import { MLCEngine, deleteModelAllInfoInCache } from "./runtime.js";\nglobalThis.nihongoWebLLM={MLCEngine,deleteModelAllInfoInCache};\n',
);
