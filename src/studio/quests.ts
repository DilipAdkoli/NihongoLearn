import { dayKey } from "./insights.ts";
import { topics } from "./tutor.ts";
import { scenarios } from "./scenarios.ts";
import { culture, type Exercise } from "./culture.ts";
import { particleClinic, particleOptions } from "../particlePrompts.ts";
import type { Attempt } from "../storage.types";

export const bank: Exercise[] = [
  ...culture,
  ...topics.map((t) => ({ ...t, id: "grammar:" + t.id, skill: "Grammar" })),
  ...scenarios.flatMap((scene) =>
    scene.lessons.map((turn) => ({
      ...turn,
      id: "roleplay:" + turn.id,
      skill: "Roleplay",
      stem: turn.japanese,
    })),
  ),
  ...particleClinic.map(([stem, prompt, answer, feedback, id]) => ({
    stem,
    prompt,
    answer,
    feedback,
    id,
    skill: "Particles",
    choices: particleOptions,
  })),
];
export type Period = "Daily" | "Weekly";
export function periodKey(period: Period, today: Date) {
  const date = new Date(today);
  if (period === "Weekly")
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return period + "-" + dayKey(date);
}
function rank(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function quest(period: Period, today: Date) {
  const key = periodKey(period, today);
  const size = period === "Weekly" ? 12 : 5;
  const order = bank
    .map((item) => ({ item, score: rank(key + "|" + item.id) }))
    .sort((a, b) => a.score - b.score);
  const rows: Exercise[] = [];
  for (const group of ["culture", "grammar", "roleplay", "particle"]) {
    rows.push(
      ...order
        .filter((x) => x.item.id.startsWith(group + ":"))
        .slice(0, Math.floor(size / 4))
        .map((x) => x.item),
    );
  }
  if (size === 5) rows.push(order.find((x) => !rows.includes(x.item))!.item);
  const items = rows.sort((a, b) => rank(a.id + key) - rank(b.id + key));
  return { key, items };
}
export type Score = { item: Exercise; response: string; correct: boolean };
export function progress(key: string, items: Exercise[], attempts: Attempt[]) {
  const answers = new Map(attempts.map((a) => [a.id, a]));
  return items.flatMap((item) => {
    const a = answers.get("quest:" + key + ":" + item.id);
    if (!a) return [];
    return [{ item, response: a.answer, correct: a.correct }];
  });
}
