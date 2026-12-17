import type { Attempt } from "../storage.types";

export type Card = {
  id: string;
  front: string;
  reading: string;
  back: string;
  deck: string;
  note?: string;
};
export type Mode =
  "Recall" | "Flashcards" | "Choose" | "True or false" | "Listen" | "Match";
export type Result = { card: Card; correct: boolean; response: string };

export function shuffled<T>(items: readonly T[]) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function clean(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
}

export function answerMatches(card: Card, text: string) {
  const attempt = clean(text);
  return (
    !!attempt && [card.front, card.reading].some((v) => clean(v) === attempt)
  );
}

export function uniqueCards(cards: Card[]) {
  const fronts = new Set<string>();
  const backs = new Set<string>();
  return cards.filter((c) => {
    if (fronts.has(c.front) || backs.has(c.back)) return false;
    fronts.add(c.front);
    backs.add(c.back);
    return true;
  });
}

export function lastTries(attempts: readonly Attempt[]) {
  const latest = new Map<string, Attempt>();
  for (const a of attempts) {
    const prior = latest.get(a.kanaId);
    if (!prior || prior.at < a.at || (prior.at === a.at && prior.id < a.id))
      latest.set(a.kanaId, a);
  }
  return latest;
}

export function parseRows(input: string, deck: string) {
  const lines = input
    .replace(/^\ufeff/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim());
  if (lines.length > 1000 || !lines.length)
    throw Error("Use 1 to 1,000 lines per import.");
  const rows: Omit<Card, "id">[] = [];
  for (const [i, line] of lines.entries()) {
    const parts = line.split("\t").map((s) => s.trim());
    if (parts.length === 2) parts.splice(1, 0, "");
    const [front, reading, back, note = ""] = parts;
    if (
      parts.length < 3 ||
      parts.length > 4 ||
      !front ||
      !back ||
      parts.some((v) => v.length > 500)
    )
      throw Error(
        "Check line " +
          (i + 1) +
          ". Use Japanese, reading and meaning separated by tabs. Each field can have up to 500 characters.",
      );
    rows.push({ deck, front, reading, back, note });
  }
  return rows;
}

export function cardRows(cards: readonly Card[]) {
  return cards
    .map((c) =>
      [c.front, c.reading, c.back, c.note ?? ""]
        .map((v) => v.replace(/[\t\r\n]+/g, " "))
        .join("\t"),
    )
    .join("\n");
}

export function addCards(
  old: Card[],
  additions: Omit<Card, "id">[],
  makeId: () => string,
) {
  const key = (card: Omit<Card, "id">) =>
    JSON.stringify([card.deck, card.front, card.reading, card.back]);
  const known = new Set(old.map(key));
  const next = [...old];
  for (const card of additions) {
    if (known.has(key(card))) continue;
    known.add(key(card));
    next.push({ ...card, id: "custom:" + makeId() });
  }
  return next;
}
