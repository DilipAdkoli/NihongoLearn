import type { Attempt } from "../storage.types";
import { kana } from "../learning.ts";
import { lastTries } from "./cards.ts";

const scripts = new Map(
  kana.map((k) => [k.id, k.script === "hiragana" ? "Hiragana" : "Katakana"]),
);
const categories: Record<string, string> = {
  intro: "Japanese guide",
  entry: "Guide words",
  hand: "Guide words",
  rule: "Guide grammar",
  glyph: "Guide kanji",
  gap: "Sentence gaps",
  clip: "Guide listening",
  kanji: "Kanji",
  "kanji-recall": "Kanji",
  "kanji-reading": "Kanji",
  character: "Kanji",
  pattern: "Course grammar",
  term: "Course vocabulary",
  line: "Course sentences",
  particle: "Particles",
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  "vocabulary-recall": "Vocabulary",
  "saved-word-recall": "Vocabulary",
  "saved-words": "Vocabulary",
  lex: "Dictionary",
  custom: "My decks",
  "script-card": "Kana cards",
  exam: "JLPT",
  unit: "Level paths",
  writing: "Writing",
  "writing-type": "Writing",
  reading: "Reading",
  "passage-listening": "Listening",
  "vocabulary-listening": "Listening",
  "schedule-listening": "Listening",
  "sound-listening": "Listening",
  conversation: "Conversation",
  roleplay: "Roleplay",
  culture: "Culture",
  pack: "My lessons",
  verb: "Conjugation",
  dictation: "Dictation",
  story: "Stories",
  context: "Stories",
};
export const activities: Record<string, string> = {
  "Japanese guide": "/studio?tool=guide&band=Start",
  "Guide words": "/studio?tool=guide&area=Words",
  "Guide grammar": "/studio?tool=guide&area=Grammar",
  "Guide kanji": "/studio?tool=guide&area=Kanji",
  "Sentence gaps": "/studio?tool=guide&area=Fill%20in%20the%20word",
  "Guide listening": "/studio?tool=guide&area=Audio%20sentences",
  Hiragana: "/hiragana-path",
  Katakana: "/katakana-path",
  Kanji: "/studio?tool=kanji",
  Particles: "/learn",
  Grammar: "/grammar",
  Conjugation: "/studio?tool=forms",
  Vocabulary: "/vocabulary",
  Reading: "/reading",
  Stories: "/studio?tool=stories",
  Dictation: "/studio?tool=reader",
  Listening: "/passage-listening",
  Writing: "/writing",
  Conversation: "/conversation",
  Roleplay: "/studio?tool=speak",
  Culture: "/studio?tool=challenges",
  "My lessons": "/studio?tool=workshop",
  JLPT: "/studio?tool=exam",
  "Level paths": "/studio?tool=path",
  Dictionary: "/studio?tool=words",
  "Course grammar": "/studio?tool=course",
  "Course vocabulary": "/studio?tool=course&area=Words",
  "Course sentences": "/studio?tool=course&area=Sentences",
  "My decks": "/studio?tool=decks",
  "Kana cards": "/studio?tool=decks&deck=Hiragana",
};
export function skillOf(attempt: Attempt) {
  const prefix = attempt.kanaId.split(":")[0];
  return (
    scripts.get(attempt.kanaId) ??
    (Object.hasOwn(categories, prefix) ? categories[prefix] : "Other lessons")
  );
}
export function dayKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function insights(attempts: readonly Attempt[], now: Date) {
  const history = attempts.filter((a) => a.at <= now.getTime());
  const recent = lastTries(history);
  const counts = new Map<string, number>();
  let xp = 0;
  for (const a of history) {
    const day = dayKey(new Date(a.at));
    counts.set(day, (counts.get(day) ?? 0) + 1);
    if (a.correct) xp += a.mode === "recall" ? 10 : 5;
  }
  const today = dayKey(now);
  const cursor = new Date(now);
  let streak = 0;
  if (!counts.has(today)) cursor.setDate(cursor.getDate() - 1);
  while (counts.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const period = Array.from({ length: 28 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - 27 + i);
    const day = dayKey(date);
    return { day, count: counts.get(day) ?? 0 };
  });
  const week = period.slice(-7).reduce((n, d) => n + d.count, 0);
  const previous = period.slice(-14, -7).reduce((n, d) => n + d.count, 0);
  const groups = new Map<
    string,
    { name: string; correct: number; total: number }
  >();
  for (const a of recent.values()) {
    const name = skillOf(a);
    const group = groups.get(name) ?? { name, correct: 0, total: 0 };
    group.total++;
    if (a.correct) group.correct++;
    groups.set(name, group);
  }
  const skills = [...groups.values()].sort(
    (a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total,
  );
  const weak = skills.find((s) => s.correct < s.total);
  const milestones = [
    ["First step", history.length, 1],
    [
      "Recall builder",
      history.filter((a) => a.correct && a.mode === "recall").length,
      25,
    ],
    [
      "Listening ear",
      history.filter((a) => a.correct && a.mode === "listening").length,
      20,
    ],
    [
      "Hiragana",
      groups.get("Hiragana")?.correct ?? 0,
      kana.filter((k) => k.script === "hiragana").length,
    ],
    [
      "Katakana",
      groups.get("Katakana")?.correct ?? 0,
      kana.filter((k) => k.script === "katakana").length,
    ],
    ["Word collector", groups.get("Vocabulary")?.correct ?? 0, 50],
    ["Kanji reader", groups.get("Kanji")?.correct ?? 0, 25],
    ["Seven study days", counts.size, 7],
  ] as const;
  return {
    week,
    previous,
    skills,
    weak,
    streak,
    period,
    xp,
    days: counts.size,
    today: counts.get(today) ?? 0,
    milestones,
  };
}
