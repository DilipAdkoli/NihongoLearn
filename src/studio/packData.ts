import { z } from "zod";
import { clean, type Card } from "./cards.ts";
import type { Exercise } from "./culture.ts";
const key = z.string().regex(/^[A-Za-z0-9-]{1,100}$/);
const label = z.string().trim().min(1).max(500);
const prompt = z
  .object({
    id: key,
    stem: label,
    prompt: label,
    answer: label,
    b: label,
    c: label,
    feedback: label,
  })
  .strict()
  .refine(
    (q) => new Set([q.answer, q.b, q.c].map(clean)).size === 3,
    "Answers must be distinct.",
  );
export const packSchema = z
  .object({
    id: key,
    title: z.string().trim().min(1).max(80),
    introduction: z.string().max(4000),
    source: z.string().max(500),
    revision: z.number().int().positive(),
    items: z.array(prompt).min(1).max(100),
  })
  .strict()
  .refine((pack) => {
    return (
      new Set(pack.items.map((q) => q.id)).size === pack.items.length &&
      new Set(
        pack.items.map((q) => JSON.stringify([clean(q.stem), clean(q.prompt)])),
      ).size === pack.items.length
    );
  }, "Repeated question in this lesson.");
export type Pack = z.infer<typeof packSchema>;
export type Prompt = Pack["items"][number];
export function questionIssue(q: Prompt) {
  if (
    ![q.prompt, q.stem, q.answer, q.b, q.c, q.feedback].every((t) => t.trim())
  )
    return "Fill in the Japanese text, question, all three choices and explanation.";
  if (new Set([q.answer, q.b, q.c].map(clean)).size !== 3)
    return "Give three distinct answer choices.";
  return "";
}
export function packExercises(pack: Pack): Exercise[] {
  return pack.items.map((q) => ({
    id: "pack:" + pack.id + ":" + q.id,
    skill: pack.title,
    stem: q.stem,
    prompt: q.prompt,
    answer: q.answer,
    choices: [q.answer, q.b, q.c],
    feedback: q.feedback,
  }));
}
export function packJSON(pack: Pack) {
  return JSON.stringify(
    {
      format: "nihongolearn-lesson",
      version: 1,
      lesson: packSchema.parse(pack),
    },
    null,
    2,
  );
}
export function readPack(text: string) {
  return z
    .object({
      format: z.literal("nihongolearn-lesson"),
      version: z.literal(1),
      lesson: packSchema,
    })
    .strict()
    .parse(JSON.parse(text)).lesson;
}
export function convertCards(cards: Card[], uniqueId: () => string): Prompt[] {
  const unique: Card[] = [];
  const fronts = new Set<string>(),
    meanings = new Set<string>();
  for (const card of cards) {
    if (
      card.front.length > 500 ||
      card.back.length > 500 ||
      !card.front.trim() ||
      !card.back.trim() ||
      fronts.has(clean(card.front)) ||
      meanings.has(clean(card.back))
    )
      continue;
    fronts.add(clean(card.front));
    meanings.add(clean(card.back));
    unique.push(card);
    if (unique.length === 100) break;
  }
  if (unique.length < 3) return [];
  return unique.map((c, i) => ({
    id: uniqueId(),
    stem: c.front,
    prompt: "Which meaning matches?",
    answer: c.back,
    b: unique[(i + 1) % unique.length].back,
    c: unique[(i + 2) % unique.length].back,
    feedback: [c.front, c.reading, c.back]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 500),
  }));
}
