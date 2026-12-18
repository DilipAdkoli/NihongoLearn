import {
  questions,
  levels,
  sections,
  type Level,
  type Section,
} from "./examBank.ts";
import { passageQuestions } from "./passages.ts";
import { sets } from "./examSets.ts";
import type { Question } from "./examBank.ts";
import { shuffled } from "./cards.ts";
export type Paper = {
  id: string;
  name: string;
  start: number;
  deadline: number;
  submitted?: number;
  items: { id: string; options: string[] }[];
  selections: Record<string, string>;
  flags: string[];
  transcripts: string[];
  index: number;
};
export const extended: Question[] = levels.flatMap((level) => {
  const map = (section: Section, rows: typeof sets.N5.words) =>
    rows.map(([key, prompt, choices, reason]): Question => ({
      id: "exam:guide:" + level + ":" + section + ":" + key,
      level,
      section,
      prompt,
      choices,
      answer: choices[0],
      reason,
    }));
  return [
    ...map("Vocabulary", sets[level].words),
    ...map("Grammar", sets[level].grammar),
    ...passageQuestions.filter((q) => q.level === level),
  ];
});
export const bank = new Map([...questions, ...extended].map((q) => [q.id, q]));
export function longPaper(level: Level, form: "A" | "B" | "Both") {
  return sections.flatMap((section) => {
    const group = extended.filter(
      (q) => q.level === level && q.section === section,
    );
    const half = group.length / 2;
    return (
      form === "Both"
        ? group
        : form === "A"
          ? group.slice(0, half)
          : group.slice(half)
    ).map((q) => q.id);
  });
}
export function makePaper(
  id: string,
  name: string,
  ids: string[],
  minutes: number,
  now: number,
): Paper {
  return {
    id,
    name,
    start: now,
    deadline: minutes ? now + minutes * 60_000 : 0,
    items: ids.map((id) => ({ id, options: shuffled(bank.get(id)!.choices) })),
    selections: {},
    flags: [],
    transcripts: [],
    index: 0,
  };
}
export function paperItems(
  level: Level,
  section: Section | "Mixed" | "Placement",
) {
  if (section === "Placement")
    return levels.flatMap((band) =>
      sections
        .slice(0, 2)
        .map(
          (skill) =>
            questions.find((q) => q.level === band && q.section === skill)!.id,
        ),
    );
  return shuffled(
    questions
      .filter(
        (q) =>
          q.level === level && (section === "Mixed" || q.section === section),
      )
      .map((q) => q.id),
  );
}
export function evaluate(paper: Paper) {
  const items = paper.items.map(({ id }) => bank.get(id)!);
  const correct = items.filter((q) => q.answer === paper.selections[q.id]);
  const missed = items.filter((q) => q.answer !== paper.selections[q.id]);
  const summary = sections
    .map((section) => ({
      section,
      total: items.filter((q) => q.section === section).length,
      correct: correct.filter((q) => q.section === section).length,
    }))
    .filter((s) => s.total);
  const recommended =
    levels.find((level) => missed.some((q) => q.level === level)) ??
    items.at(-1)?.level;
  return { items, correct, missed, summary, recommended };
}
export function daysTo(date: string, now: Date) {
  const [year, month, day] = date.split("-").map(Number);
  return Math.round(
    (Date.UTC(year, month - 1, day) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86_400_000,
  );
}
