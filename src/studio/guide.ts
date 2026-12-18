import { essentials } from "./essentials.ts";
import { levels, type Level } from "./examBank.ts";
import { comprehension, passages } from "./passages.ts";
import type { Retry } from "./retryItems.ts";

export type Example = {
  ja: string;
  en: string;
  furigana?: string;
  tatoeba_id?: number;
  gap?: boolean;
};
type Word = {
  id: string;
  word: string;
  reading: string;
  romaji: string;
  meanings: string[];
  pos?: string[];
  examples?: Example[];
};
type Pattern = {
  id: string;
  pattern: string;
  romaji: string;
  meaning: string;
  formation: string;
  notes?: string;
  tags: string[];
  examples: Example[];
};
type Glyph = {
  character: string;
  strokes: number;
  radical: string;
  onyomi: string[];
  kunyomi: string[];
  meanings: string[];
  words?: string[];
  supplementary?: boolean;
};
export type GuideData = {
  pos: Record<string, string>;
  data: Record<Level, { grammar: Pattern[]; vocab: Word[]; kanji: Glyph[] }>;
};
export const stages = ["Start", ...levels] as const;
export type Stage = (typeof stages)[number];
export const areas = [
  "Grammar",
  "Words",
  "Kanji",
  "Reading",
  "Listening",
  "Fill in the word",
  "Audio sentences",
] as const;
export type Area = (typeof areas)[number] | "Basics";
export type Lesson = Retry & {
  kind: Area;
  title: string;
  subtitle: string;
  point: string;
  note?: string;
  sound?: string;
  reading?: string;
  examples?: Example[];
  related?: Word[];
  group?: string;
};
export type Guide = {
  lessons: Lesson[];
  chapters: Lesson[][];
  audio: Lesson[];
  gaps: Lesson[];
};
export const starter: Lesson[] = essentials.map(
  ([title, point, ja, sound, en, prompt, answer, b, c, feedback], i) => ({
    id: "intro:" + i,
    kind: "Basics",
    title,
    subtitle: en,
    point,
    reading: sound,
    examples: [{ ja, en }],
    prompt,
    answer,
    choices: [answer, b, c],
    feedback,
  }),
);

export function splitParts<T>(list: T[], n: number) {
  return Array.from({ length: n }, (_, i) =>
    list.slice(
      Math.floor((i * list.length) / n),
      Math.floor(((i + 1) * list.length) / n),
    ),
  );
}
export const intro: Guide = {
  lessons: starter,
  chapters: splitParts(starter, 6),
  audio: [],
  gaps: [],
};
export const sectionName: Record<Stage, string> = {
  Start: "Your first sentences",
  N5: "Daily essentials",
  N4: "Everyday conversations",
  N3: "Independent reading",
  N2: "Arguments and decisions",
  N1: "Nuance and inference",
};
export const targets: Record<Stage, string> = {
  Start:
    "Say each example aloud. Learn the two kana scripts alongside these 24 lessons, then try N5.",
  N5: "Introduce yourself, ask for directions and follow short notes. Read one example without the pronunciation before you move on.",
  N4: "Follow a change of plans, explain a reason and retell a short conversation in your own words.",
  N3: "Follow connected paragraphs. Find the reason, the turning point and the final decision, then summarize them in Japanese.",
  N2: "Compare arguments and pick out unstated conditions. Explain why a tempting answer conflicts with the passage.",
  N1: "Track a writer’s assumptions across paragraphs. Defend your interpretation with two details and listen again at natural speed.",
};

// Pick reproducible distractors for retries. Skip identical readings and shared glosses.
function choices<T>(
  a: T[],
  i: number,
  label: (v: T) => string,
  allow: (v: T) => boolean = () => true,
) {
  const values = new Set([label(a[i])]);
  const offset = (i * 43 + 17) % a.length;
  for (let j = 0; j < a.length && values.size < 4; j++) {
    const v = a[(offset + j) % a.length];
    if (allow(v)) values.add(label(v));
  }
  return Array.from(values);
}
function separate(a: string[], b: string[]) {
  return !a.some((v) => b.some((w) => v.toLowerCase() === w.toLowerCase()));
}
function audioFor(c: GuideData, level: Level) {
  const seen = new Set<number>();
  const clips: Example[] = [];
  for (const band of levels) {
    for (const v of c.data[band].vocab)
      for (const e of v.examples ?? []) {
        if (!e.tatoeba_id || seen.has(e.tatoeba_id)) continue;
        seen.add(e.tatoeba_id);
        if (band === level) clips.push(e);
      }
    if (band === level) break;
  }
  return clips.map((e, i): Lesson => ({
    id: "clip:" + level + ":" + e.tatoeba_id,
    kind: "Audio sentences",
    title: e.ja,
    subtitle: e.en,
    point:
      "Repeat what you hear. Compare it to the written line after answering.",
    examples: [e],
    audio: e.ja,
    prompt: "Which sentence matches what you heard?",
    answer: e.en,
    choices: choices(clips, i, (t) => t.en),
    feedback: "Tatoeba #" + e.tatoeba_id + " · " + e.ja + " · " + e.en,
  }));
}
const variants: Record<string, [note: string, ...readings: string[]]> = {
  N5私: [
    "Use わたし in everyday polite speech. わたくし is more formal.",
    "わたし",
    "わたくし",
  ],
  N5何: [
    "Say なん before です, as in 何ですか. Say なに in 何を食べますか.",
    "なに",
    "なん",
  ],
  N3何: ["Before を, use なに. Before です, use なん.", "なに", "なん"],
  N5四: ["Use よん when counting things and よ in 四時（よじ）.", "よん"],
  N5七: ["なな is also common. Say しちじ for seven o’clock.", "なな"],
  N5九: ["Say くじ for nine o’clock.", "く"],
  N5明日: [
    "あした is conversational. あす also occurs in announcements. みょうにち is formal.",
    "あす",
    "みょうにち",
  ],
  N4明日: [
    "あす is common in announcements. あした is conversational.",
    "あした",
    "みょうにち",
  ],
  N5今日: ["Use きょう for today in everyday speech."],
  N3今日: ["Read こんにち for the present day or era."],
  N3日本: ["Both にほん and にっぽん are used for Japan.", "にほん"],
  N5あなた: [
    "When you know someone’s name, their name plus さん is often more natural.",
  ],
  N5人: ["ひと is a person. じん appears in nationalities such as 日本人."],
  N1人: ["Read this suffix as in 日本人."],
  N1来る: [
    "Here the reading is used before an upcoming date, as in 来る月曜日.",
  ],
  N5来る: ["Use the dictionary form of the verb, as in 友達が来る."],
  N3工場: [
    "This reading often describes a workshop or a small factory.",
    "こうじょう",
  ],
  N4工場: [
    "The alternative こうば often describes a smaller workshop.",
    "こうば",
  ],
};
const cache = new WeakMap<GuideData, Partial<Record<Level, Guide>>>();
export function guideFor(c: GuideData, level: Level): Guide {
  const existing = cache.get(c) ?? {};
  if (existing[level]) return existing[level];
  const { grammar, vocab, kanji } = c.data[level];
  const lookup = new Map<string, Word[]>();
  for (const l of levels)
    for (const w of c.data[l].vocab) {
      const found = lookup.get(w.word);
      if (found) found.push(w);
      else lookup.set(w.word, [w]);
    }
  const patterns = grammar.map((g, i): Lesson => {
    const line = g.examples.at(-1)!;
    return {
      id: "rule:" + level + ":" + g.id,
      kind: "Grammar",
      title: g.pattern,
      subtitle: g.meaning,
      point: g.formation,
      reading: g.romaji,
      note: g.notes,
      examples: g.examples,
      prompt: "Which translation fits the example?",
      stem: line.ja,
      answer: line.en,
      choices: choices(grammar, i, (v) => v.examples.at(-1)!.en),
      feedback:
        g.pattern + " · " + g.meaning + " · " + (g.notes ?? g.formation),
    };
  });
  const words = vocab.map((v, i): Lesson => {
    const [usage, ...variantsForWord] = variants[level + v.word] ?? [];
    const alternatives = variantsForWord.filter((a) => a !== v.reading);
    const many = (lookup.get(v.word)?.length ?? 0) > 1;
    const written = /\p{Script=Han}/u.test(v.word);
    const gloss = v.meanings.join(" · ");
    const point = v.pos?.map((p) => c.pos[p] ?? p).join(" · ") ?? "";
    const answer = written ? v.reading : gloss;
    return {
      id: "entry:" + level + ":" + v.id,
      kind: "Words",
      title: v.word,
      subtitle: gloss,
      reading: v.reading,
      point,
      note: [v.romaji, usage].filter(Boolean).join("\n"),
      alternatives,
      sound: v.reading,
      examples: v.examples,
      prompt: written
        ? many && usage && !alternatives.length
          ? "How do you read this word? " + usage.replaceAll(v.reading, "___")
          : "How do you read this word?"
        : "What does this word mean?",
      stem:
        v.word + (many && written ? " · " + gloss : many ? " · " + point : ""),
      answer,
      choices: choices(
        vocab,
        i,
        (w) => (written ? w.reading : w.meanings.join(" · ")),
        (w) =>
          w.word !== v.word &&
          (written
            ? !alternatives.includes(w.reading)
            : separate(w.meanings, v.meanings)),
      ),
      feedback: [v.word, v.reading, gloss, usage].filter(Boolean).join(" · "),
    };
  });
  const glyphs = kanji.map((k, i): Lesson => {
    const related = (k.words ?? [])
      .flatMap((w) => lookup.get(w) ?? [])
      .slice(0, 6);
    const gloss = k.meanings.join(" · ");
    return {
      id: "glyph:" + level + ":" + k.character,
      kind: "Kanji",
      title: k.character,
      subtitle: gloss,
      point:
        k.strokes +
        " strokes · Radical " +
        k.radical +
        (k.supplementary ? " · Supplementary" : ""),
      note: [
        k.onyomi.length ? "On · " + k.onyomi.join("、") : "",
        k.kunyomi.length ? "Kun · " + k.kunyomi.join("、") : "",
      ]
        .filter(Boolean)
        .join("\n"),
      related,
      stem: k.character,
      prompt: "Which meaning belongs to this kanji?",
      answer: gloss,
      choices: choices(
        kanji,
        i,
        (g) => g.meanings.join(" · "),
        (g) => separate(k.meanings, g.meanings),
      ),
      feedback:
        k.character +
        " · " +
        gloss +
        (related[0]
          ? " · " + related[0].word + " (" + related[0].reading + ")"
          : ""),
    };
  });
  const sets = passages
    .filter((t) => t.level === level)
    .map((t) =>
      comprehension(t).map((q, i): Lesson => ({
        id: q.id,
        kind: t.section,
        title: t.title,
        subtitle: "Question " + (i + 1) + " of " + t.checks.length,
        point: t.summary,
        note: t.glossary,
        group: t.id,
        prompt: q.prompt,
        stem: t.section === "Reading" ? t.body : undefined,
        audio: t.section === "Listening" ? t.body : undefined,
        answer: q.answer,
        choices: q.choices,
        feedback: q.reason,
      })),
    );
  const count = Math.ceil(words.length / 12);
  const per = [words, patterns, glyphs].map((a) => splitParts(a, count));
  const chapters = Array.from({ length: count }, (_, i) => {
    const [w, g, k] = per.map((a) => a[i]);
    return [
      ...g,
      ...w.slice(0, 6),
      ...k,
      ...w.slice(6),
      ...sets
        .filter(
          (_, idx) => Math.floor(((idx + 1) * count) / sets.length) === i + 1,
        )
        .flat(),
    ];
  });
  const result = {
    chapters,
    lessons: chapters.flat(),
    audio: audioFor(c, level),
    gaps: words.flatMap((w) =>
      (w.examples ?? [])
        .filter((e) => e.gap)
        .map((e): Lesson => {
          const stem = e.ja.replace(w.title, "（　　）");
          return {
            id:
              "gap:" +
              level +
              ":" +
              e.tatoeba_id +
              ":" +
              w.id.split(":").at(-1),
            kind: "Fill in the word",
            title: stem,
            subtitle: e.en,
            point: w.subtitle,
            reading: w.reading,
            kana: w.reading,
            alternatives: w.alternatives,
            examples: [e],
            stem,
            prompt: e.en,
            answer: w.title,
            feedback:
              "Tatoeba #" +
              e.tatoeba_id +
              " · " +
              w.title +
              "（" +
              w.reading +
              "） · " +
              w.subtitle +
              " · " +
              e.ja,
          };
        }),
    ),
  };
  existing[level] = result;
  cache.set(c, existing);
  return result;
}

export function guideReviews(ids: Set<string>, c?: GuideData) {
  const found: Lesson[] = starter.filter((i) => ids.has(i.id));
  if (c) {
    const needed = new Set(
      Array.from(ids)
        .filter((id) => /^(rule|entry|glyph|clip|gap):/.test(id))
        .map((id) => id.split(":")[1]),
    );
    for (const l of levels)
      if (needed.has(l)) {
        const g = guideFor(c, l);
        for (const v of [g.lessons, g.audio, g.gaps])
          for (const i of v) if (ids.has(i.id)) found.push(i);
      }
  }
  return found;
}
