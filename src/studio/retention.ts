import type { Attempt } from "../storage.types";
import { skillOf, dayKey } from "./insights.ts";
import { recallEstimates } from "../review.ts";
const day = 86400000;
type Score = { right: number; total: number };
function count(): Score {
  return { right: 0, total: 0 };
}
function add(score: Score, ok: boolean) {
  score.total++;
  if (ok) score.right++;
}
export function accuracy(score: Score) {
  return score.total
    ? Math.round((score.right * 100) / score.total) + "%"
    : "—";
}
export function report(
  attempts: readonly Attempt[],
  now: number,
  days = 0,
  skill = "",
) {
  const history = attempts
    .filter((a) => a.at <= now && (!skill || skillOf(a) === skill))
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const from = days ? start.getTime() : 0;
  const previous = new Map<string, number>();
  const rows = new Map<
    string,
    { name: string; score: Score; delayed: Score; ids: Set<string> }
  >();
  const modes = { recognition: count(), recall: count(), listening: count() };
  const first = count(),
    repeat = count(),
    delayed = count(),
    recent = count(),
    old = count(),
    all = count();
  const stable = new Map<string, number>();
  const misses = new Map<string, number>();
  for (const a of history) {
    const prior = previous.get(a.kanaId);
    previous.set(a.kanaId, a.at);
    const gap = prior === undefined ? null : a.at - prior;
    if (a.at < from) continue;
    const name = skillOf(a);
    const row = rows.get(name) ?? {
      name,
      score: count(),
      delayed: count(),
      ids: new Set<string>(),
    };
    rows.set(name, row);
    row.ids.add(a.kanaId);
    add(row.score, a.correct);
    add(modes[a.mode], a.correct);
    add(all, a.correct);
    add(gap === null ? first : repeat, a.correct);
    if (!a.correct) misses.set(a.kanaId, (misses.get(a.kanaId) ?? 0) + 1);
    if (a.mode === "recall") {
      if (!a.correct) stable.delete(a.kanaId);
      if (gap !== null && gap >= day) {
        add(row.delayed, a.correct);
        add(delayed, a.correct);
        add(gap < 7 * day ? recent : old, a.correct);
        if (a.correct) stable.set(a.kanaId, (stable.get(a.kanaId) ?? 0) + 1);
      }
    }
  }
  return {
    all,
    first,
    repeat,
    delayed,
    recent,
    old,
    modes,
    rows: [...rows.values()].sort(
      (a, b) =>
        a.score.right / a.score.total - b.score.right / b.score.total ||
        b.score.total - a.score.total,
    ),
    consistent: [...stable.values()].filter((n) => n >= 2).length,
    hard: [...misses.values()].filter((n) => n >= 3).length,
  };
}
export function forecast(
  attempts: readonly Attempt[],
  now: number,
  skill = "",
) {
  const scope = attempts.filter(
    (a) => a.at <= now && (!skill || skillOf(a) === skill),
  );
  const state = recallEstimates(scope, now);
  const labels = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    return { date: dayKey(date), count: 0 };
  });
  let due = 0,
    total = 0,
    stability = 0;
  for (const card of state) {
    if (card.dueAt <= now) due++;
    const date = dayKey(new Date(Math.max(now, card.dueAt)));
    const slot = labels.find((s) => s.date === date);
    if (slot) slot.count++;
    total += card.chance;
    stability += card.stability;
  }
  return {
    labels,
    due,
    count: state.length,
    estimate: state.length ? Math.round((total * 100) / state.length) : null,
    stability: state.length
      ? Number((stability / state.length).toFixed(1))
      : null,
  };
}
