import { bank } from "./quests.ts";
import type { Attempt } from "../storage.types";
import { lastTries } from "./cards.ts";
import type { Exercise } from "./culture";

export type Pick = { item: Exercise; reason: string };
export function personalSet(attempts: Attempt[], now: number) {
  const recent = lastTries(attempts);
  const counts = new Map<string, number>();
  const hits = new Map<string, number>();
  const skills = new Map<string, { tried: number; miss: number }>();
  for (const a of attempts) {
    const map = a.correct ? hits : counts;
    map.set(a.kanaId, 1 + (map.get(a.kanaId) ?? 0));
  }
  const area = (q: Exercise) => q.id.split(":")[0];
  for (const q of bank) {
    const a = recent.get(q.id);
    if (!a) continue;
    const prior = skills.get(area(q)) ?? { tried: 0, miss: 0 };
    prior.tried++;
    if (!a.correct) prior.miss++;
    skills.set(area(q), prior);
  }
  const priority = (q: Exercise) => {
    const cur = skills.get(area(q));
    return cur ? (1 + cur.miss) / (2 + cur.tried) : 0.5;
  };
  const overdue = (q: Exercise) => {
    const a = recent.get(q.id);
    return (
      a?.correct &&
      now - a.at >=
        86400000 * Math.min(14, 2 ** Math.min(4, (hits.get(q.id) ?? 1) - 1))
    );
  };
  const questions: Pick[] = [];
  function add(rows: Exercise[], take: number, reason: string) {
    for (const item of rows) {
      if (take <= 0 || questions.length >= 5) break;
      if (questions.some((q) => q.item.id === item.id)) continue;
      questions.push({ item, reason });
      take--;
    }
  }
  const missed = bank
    .filter((q) => recent.get(q.id)?.correct === false)
    .sort(
      (a, b) =>
        (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) ||
        recent.get(b.id)!.at - recent.get(a.id)!.at,
    );
  const due = bank
    .filter(overdue)
    .sort((a, b) => recent.get(a.id)!.at - recent.get(b.id)!.at);
  const fresh = bank
    .filter((q) => !recent.has(q.id))
    .sort((a, b) => priority(b) - priority(a));
  add(missed, 2, "Revisit a miss");
  add(due, 2, "Check later recall");
  const used = new Set<string>();
  for (const q of fresh) {
    if (used.has(area(q))) continue;
    used.add(area(q));
    add([q], 1, "New question");
  }
  add(fresh, 5, "New question");
  add(missed, 5, "Revisit a miss");
  add(due, 5, "Check later recall");
  add(
    [...bank].sort(
      (a, b) => (recent.get(a.id)?.at ?? 0) - (recent.get(b.id)?.at ?? 0),
    ),
    5,
    "Refresh",
  );
  return questions;
}
export function describeSet(plan: Pick[]) {
  return plan
    .map(
      ({ item, reason }) =>
        reason +
        " · " +
        item.skill +
        " · " +
        item.stem +
        " · " +
        item.prompt +
        " · Key: " +
        item.answer +
        " · " +
        item.feedback,
    )
    .join("\n")
    .slice(0, 1100);
}
