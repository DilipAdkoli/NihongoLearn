import { createEmptyCard, fsrs, Rating, type Card } from "ts-fsrs";
import type { StudyData, Attempt } from "./storage.types";

const scheduler = fsrs({ enable_fuzz: false });

function replay(attempts: readonly Attempt[]) {
  const cards = new Map<string, Card>();
  const history = attempts
    .filter((a) => a.mode === "recall")
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  for (const attempt of history) {
    const time = new Date(attempt.at);
    const card = cards.get(attempt.kanaId) ?? createEmptyCard(time);
    const rating = attempt.correct ? Rating.Good : Rating.Again;
    cards.set(attempt.kanaId, scheduler.next(card, time, rating).card);
  }
  return cards;
}
export function recallEstimates(attempts: readonly Attempt[], now: number) {
  const cards = replay(attempts.filter((a) => a.at <= now));
  return Array.from(cards, ([id, card]) => {
    const elapsed = Math.max(
      0,
      Math.floor((now - (card.last_review?.getTime() ?? now)) / 86400000),
    );
    return {
      id,
      dueAt: card.due.getTime(),
      stability: card.stability,
      chance: scheduler.model.forgettingCurve(card, elapsed),
    };
  });
}

export function reviewQueue(
  data: StudyData,
  knownIds: readonly string[],
  now: number,
) {
  const order = new Map<string, number>();
  knownIds.forEach((id, i) => {
    if (!order.has(id)) order.set(id, i);
  });
  const studied = new Set(data.seen.filter((id) => order.has(id)));
  const attempts = data.attempts.filter((a) => order.has(a.kanaId));
  for (const a of attempts) studied.add(a.kanaId);
  const cards = replay(attempts);
  return [...studied]
    .map((id) => ({
      id,
      dueAt: cards.get(id)?.due.getTime() ?? now,
    }))
    .sort((a, b) => a.dueAt - b.dueAt || order.get(a.id)! - order.get(b.id)!);
}
