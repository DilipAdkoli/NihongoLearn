import { courseReviews, type Corpus } from "./course.ts";
import { stories } from "./stories.ts";
import { packExercises, type Pack } from "./packData.ts";
import { lastTries, clean, type Card } from "./cards.ts";
import { units } from "./tracks.ts";
import { paradigms, forms, explain, formOrder } from "./inflections.ts";
import { scenarios } from "./scenarios.ts";
import { culture } from "./culture.ts";
import { bank } from "./examScoring.ts";
import { guideReviews, type GuideData } from "./guide.ts";
import { parseDocument } from "./immersion.ts";
import { reading } from "../reading.ts";
import { kana } from "../learning.ts";
import { reviewQueue } from "../review.ts";
import { skillOf } from "./insights.ts";
import type { StudyData } from "../storage.types";
import type { Word } from "./Reference";
export type Glyph = { glyph: string; meanings: string[] };
export type Retry = {
  id: string;
  prompt: string;
  stem?: string;
  answer: string;
  kana?: string;
  feedback: string;
  choices?: readonly string[];
  audio?: string;
  strict?: boolean;
  alternatives?: string[];
};
export type Candidate = Retry & {
  at: number;
  skill: string;
  previous: string;
  missed: boolean;
  due: number;
};
export const studioId =
  /^(?:intro|rule|entry|hand|glyph|clip|gap|pattern|term|line|lex|character|verb|unit|roleplay|exam|story|culture|script-card|dictation|custom|pack|context):/;
function addText(
  map: Map<string, Retry>,
  id: string,
  text: string,
  title: string,
) {
  parseDocument(text).forEach(({ text: line }, i) => {
    const key = "dictation:" + id + ":" + i;
    map.set(key, {
      id: key,
      prompt:
        "Write the line from " +
        title +
        ". Match the transcript, including kanji.",
      audio: line,
      answer: line,
      feedback: "Listen again and compare the written line.",
      strict: true,
    });
  });
}
function makeIndex() {
  const map = new Map<string, Retry>();
  for (const e of paradigms)
    for (const f of formOrder) {
      if (!e.written[f]) continue;
      const id = "verb:" + e.base + ":" + f;
      map.set(id, {
        id,
        prompt: forms[f] + " · " + e.meaning,
        stem: e.base + " · " + e.kana,
        answer: e.written[f]!,
        kana: e.readings[f],
        feedback: explain(e, f),
      });
    }
  for (const u of units) {
    map.set(u.id, {
      id: u.id,
      prompt: "Recreate the model · " + u.english,
      stem: u.pattern,
      answer: u.parts.join(""),
      kana: u.kana,
      feedback: u.guide,
    });
    u.words.forEach((w, i) => {
      const id = u.id + ":" + i;
      map.set(id, {
        id,
        prompt: "Write the Japanese word for “" + w.meaning + "”.",
        answer: w.spelling,
        kana: w.kana,
        feedback: u.guide,
      });
    });
  }
  for (const scene of scenarios)
    for (const t of scene.lessons) {
      const id = "roleplay:" + t.id;
      map.set(id, {
        id,
        prompt: "Give the model reply · " + t.answerEnglish,
        stem: t.japanese,
        answer: t.answer,
        kana: t.reading,
        feedback: t.feedback,
      });
    }
  for (const q of bank.values()) {
    const item: Retry = {
      id: q.id,
      prompt: q.prompt,
      answer: q.answer,
      choices: q.choices,
      feedback: q.reason,
    };
    if (q.section === "Listening") item.audio = q.passage;
    else item.stem = q.passage;
    map.set(q.id, item);
    if (q.section === "Reading") {
      const id = "story:" + q.id;
      map.set(id, { ...item, id });
      addText(map, q.id, q.passage!, q.level + " reading");
    }
  }
  for (const s of stories) {
    addText(map, s.book.id, s.lines.map(([line]) => line).join("\n"), s.title);
    for (const q of [...s.gaps, s.check]) map.set(q.id, q);
    for (const c of s.cards)
      map.set(c.id, {
        id: c.id,
        prompt: c.back,
        stem: s.topic,
        answer: c.front,
        kana: c.reading,
        feedback: c.note ?? "",
      });
  }
  for (const t of reading)
    addText(map, t.id, t.passage.standardJapanese, t.title);
  for (const q of culture) map.set(q.id, q);
  for (const k of kana) {
    const id = "script-card:" + k.id;
    map.set(id, {
      id,
      prompt: "Type " + k.reading + " in " + k.script + ".",
      answer: k.glyph,
      strict: true,
      feedback: k.cue,
    });
  }
  return map;
}
let staticItems: Map<string, Retry> | undefined;
export function studioItems(
  ids: Set<string>,
  cards: Card[],
  words: Word[],
  glyphs: Glyph[],
  packs: Pack[] = [],
  corpus?: Corpus,
  guide?: GuideData,
) {
  const index = new Map<string, Retry>();
  for (const q of courseReviews(ids, corpus)) index.set(q.id, q);
  const targets = new Set(Array.from(ids, (id) => id.replace(/^hand:/, "")));
  for (const q of guideReviews(targets, guide)) {
    if (ids.has(q.id)) index.set(q.id, q);
    const id = "hand:" + q.id;
    if (ids.has(id))
      index.set(id, {
        ...q,
        id,
        choices: undefined,
        prompt: "Type the reading in kana.",
      });
  }
  staticItems ??= makeIndex();
  for (const id of ids) {
    const item = staticItems.get(id);
    if (item) index.set(id, item);
  }
  for (const pack of packs)
    for (const item of packExercises(pack))
      if (ids.has(item.id)) index.set(item.id, item);
  for (const c of cards)
    if (ids.has(c.id)) {
      index.set(c.id, {
        id: c.id,
        prompt: c.back,
        stem: c.deck,
        answer: c.front,
        kana: c.reading,
        feedback: c.note ?? "",
      });
    }
  for (const w of words) {
    const id = "lex:" + w.spelling + "-" + w.kana;
    if (ids.has(id))
      index.set(id, {
        id,
        prompt: w.meaning.split(" / ")[0],
        answer: w.spelling,
        kana: w.kana,
        feedback: w.meaning,
      });
  }
  for (const c of glyphs) {
    const id = "character:" + c.glyph;
    if (ids.has(id))
      index.set(id, {
        id,
        prompt: "Type the kanji · " + c.meanings.slice(0, 3).join(", "),
        answer: c.glyph,
        feedback: c.meanings.join(", "),
      });
  }
  return index;
}
export function retryMatches(item: Retry, input: string) {
  if (item.choices) return item.answer === input;
  const norm = (value: string) =>
    (item.strict ? value.normalize("NFKC").trim() : clean(value)).replace(
      /[\s\p{Punctuation}]/gu,
      "",
    );
  const typed = norm(input);
  return (
    !!typed &&
    [item.answer, item.kana, ...(item.alternatives ?? [])].some(
      (v) => !!v && norm(v) === typed,
    )
  );
}
export function revision(
  data: StudyData,
  now: number,
  cards: Card[],
  words: Word[],
  glyphs: Glyph[],
  packs: Pack[] = [],
  corpus?: Corpus,
  guide?: GuideData,
) {
  const attempts = data.attempts.filter((a) => studioId.test(a.kanaId));
  const latest = lastTries(attempts);
  const index = studioItems(
    new Set(latest.keys()),
    cards,
    words,
    glyphs,
    packs,
    corpus,
    guide,
  );
  const typed = new Set(
    attempts.filter((a) => a.mode === "recall").map((a) => a.kanaId),
  );
  const eligible = Array.from(index.values())
    .filter((item) => !item.choices && !item.audio && typed.has(item.id))
    .map((i) => i.id);
  const plan = new Map(
    reviewQueue({ ...data, attempts }, eligible, now).map((row) => [
      row.id,
      row.dueAt,
    ]),
  );
  const rows: Candidate[] = [];
  for (const [id, attempt] of latest) {
    const item = index.get(id);
    if (!item) continue;
    if (attempt.correct && !plan.has(id)) continue;
    rows.push({
      ...item,
      skill: skillOf(attempt),
      at: attempt.at,
      previous: attempt.answer,
      missed: !attempt.correct,
      due: plan.get(id) ?? now,
    });
  }
  return rows.sort(
    (a, b) =>
      Number(b.missed) - Number(a.missed) || a.due - b.due || b.at - a.at,
  );
}
