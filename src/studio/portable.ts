import { catalog } from "./catalog.ts";
import { packSchema } from "./packData.ts";
import { z } from "zod";
import { parseBackup } from "../backup.ts";
import { bank } from "./examScoring.ts";
import { levels } from "./examBank.ts";
import type { StudyData } from "../storage.types";

const name = z
  .string()
  .min(1)
  .max(500)
  .refine((s) => !["__proto__", "prototype", "constructor"].includes(s));
const stamp = z.number().int().nonnegative().max(8640000000000000);
const text = z.string().max(100000);
const paper = z
  .object({
    id: name,
    name: z.string().min(1).max(500),
    start: stamp,
    deadline: stamp,
    submitted: stamp.optional(),
    index: z.number().int().nonnegative(),
    items: z
      .array(z.object({ id: name, options: z.array(text).min(2).max(10) }))
      .min(1)
      .max(bank.size),
    flags: z.array(name),
    transcripts: z.array(name),
    selections: z.record(name, text),
  })
  .refine((p) => {
    const keys = new Set(p.items.map((t) => t.id));
    return (
      keys.size === p.items.length &&
      p.index < p.items.length &&
      p.items.every((t) => {
        const q = bank.get(t.id);
        return (
          q &&
          q.choices.length === t.options.length &&
          q.choices.every((c) => t.options.includes(c))
        );
      }) &&
      p.flags.every((id) => keys.has(id)) &&
      p.transcripts.every((id) => keys.has(id)) &&
      Object.entries(p.selections).every(
        ([id, v]) => keys.has(id) && bank.get(id)?.choices.includes(v),
      )
    );
  });
const entry = z.object({
  id: z.string().max(500),
  title: z.string().max(100),
  date: stamp,
  body: z.string().max(6000),
  notes: z.string().max(2000),
  prompt: name,
});
const cue = z.object({
  text: text.min(1),
  start: z.number().min(0).max(3600000).optional(),
  end: z.number().min(0).max(3600000).optional(),
});
const book = z
  .object({
    id: name,
    title: name,
    cues: z.array(cue).min(1).max(100000),
    translation: text.optional(),
  })
  .refine((b) =>
    b.cues.every((c, i) =>
      b.cues[0].start === undefined
        ? c.start === undefined && c.end === undefined
        : c.start !== undefined &&
          c.end !== undefined &&
          c.end > c.start &&
          (!i || c.start >= b.cues[i - 1].start!),
    ),
  );
const card = z.object({
  id: name.refine((id) => id.startsWith("custom:")),
  front: text.min(1),
  reading: text,
  back: text.min(1),
  note: text.optional(),
  deck: name,
});
const tools = z
  .object({
    favorites: z
      .array(z.enum(catalog.map((t) => t.id)))
      .max(catalog.length)
      .refine((a) => new Set(a).size === a.length),
    profile: z.object({
      name: z.string().max(32),
      focus: z.enum([
        "Everyday conversation",
        "Travel",
        "Kana",
        "Reading",
        "JLPT",
        "Speaking",
        "Writing",
        "Kanji",
        "Vocabulary",
      ]),
      minutes: z.union([
        z.literal(5),
        z.literal(10),
        z.literal(20),
        z.literal(30),
      ]),
      pace: z.enum(["Light", "Steady", "Intensive"]),
      showStreak: z.boolean(),
    }),
    level: z.enum(levels),
    examDate: z.union([z.literal(""), z.iso.date()]),
    paper: paper.nullable(),
    papers: z.array(paper).max(30),
    cards: z.array(card),
    mnemonics: z.record(name, text),
    books: z.array(book),
    book: name,
    ruby: z.boolean(),
    bookmarks: z.record(
      name,
      z.object({
        index: z.number().int().min(0).max(100000),
        notes: text,
        completed: z.boolean(),
      }),
    ),
    entries: z.array(entry.refine((e) => !!e.id)),
    draft: entry,
    packs: z.array(packSchema),
    voiceLog: z
      .array(
        z.object({ id: name, key: name, at: stamp, confident: z.boolean() }),
      )
      .max(250),
  })
  .partial()
  .strict();
export type ToolData = z.infer<typeof tools>;
export const toolKeys = Object.keys(tools.shape) as (keyof ToolData)[];
type Row = { id: string };
function mergeRows<T extends Row>(local: T[] = [], incoming: T[] = []) {
  return Array.from(
    new Map([...incoming, ...local].map((item) => [item.id, item])).values(),
  );
}
export function parseTools(input: unknown): ToolData {
  const parsed = tools.safeParse(input);
  if (!parsed.success)
    throw Error(
      "Unrecognized or damaged browser data. Check your backup and app version.",
    );
  return parsed.data;
}
export function mergeTools(local: ToolData, incoming: ToolData): ToolData {
  const chosen = { ...incoming, ...local };
  if (incoming.favorites)
    chosen.favorites = [
      ...new Set([...(local.favorites ?? []), ...incoming.favorites]),
    ];
  if (incoming.papers) {
    const current = local.papers ?? [];
    const keys = new Set(current.map((p) => p.id));
    chosen.papers = [
      ...current,
      ...incoming.papers.filter((p) => !keys.has(p.id)),
    ]
      .slice(0, 30)
      .sort((a, b) => b.start - a.start);
  }
  if (
    !local.paper &&
    incoming.paper &&
    !chosen.papers?.some((p) => p.id === incoming.paper!.id)
  )
    chosen.paper = incoming.paper;
  if (
    chosen.paper &&
    chosen.papers?.some((p) => p.id === chosen.paper!.id) &&
    !local.paper
  )
    chosen.paper = null;
  if (incoming.voiceLog)
    chosen.voiceLog = mergeRows(local.voiceLog, incoming.voiceLog)
      .sort((a, b) => a.at - b.at)
      .slice(-250);
  if (incoming.packs) chosen.packs = mergeRows(local.packs, incoming.packs);
  if (incoming.cards) chosen.cards = mergeRows(local.cards, incoming.cards);
  if (incoming.books) chosen.books = mergeRows(local.books, incoming.books);
  if (incoming.entries)
    chosen.entries = mergeRows(local.entries, incoming.entries).sort(
      (a, b) => b.date - a.date,
    );
  if (incoming.mnemonics)
    chosen.mnemonics = { ...incoming.mnemonics, ...local.mnemonics };
  if (incoming.bookmarks)
    chosen.bookmarks = { ...incoming.bookmarks, ...local.bookmarks };
  if (
    incoming.draft &&
    !local.draft?.body &&
    !local.draft?.notes &&
    !local.draft?.title
  )
    chosen.draft = incoming.draft;
  return chosen;
}
export function exportAll(data: StudyData, studio: ToolData, date: Date) {
  return JSON.stringify({
    schemaVersion: 1,
    exportedAt: date.toISOString(),
    study: data,
    studioVersion: 1,
    studio: parseTools(studio),
  });
}
export function readAll(content: string) {
  const progress = parseBackup(content);
  const raw = JSON.parse(content);
  if (raw.studioVersion !== 1 && ("studio" in raw || "studioVersion" in raw))
    throw Error("Unsupported browser backup version.");
  const studio = parseTools(raw.studioVersion === 1 ? raw.studio : {});
  return { progress, studio };
}
export function readLocal(storage: Storage, prefix: string): ToolData {
  const values: Record<string, unknown> = {};
  for (const key of toolKeys) {
    const stored = storage.getItem(prefix + key);
    if (stored !== null) values[key] = JSON.parse(stored);
  }
  return parseTools(values);
}
export function writeLocal(storage: Storage, prefix: string, data: ToolData) {
  const changes = new Map<string, string | null>();
  try {
    for (const [key, value] of Object.entries(parseTools(data))) {
      const k = prefix + key,
        previous = storage.getItem(k),
        next = JSON.stringify(value);
      if (previous === next) continue;
      storage.setItem(k, next);
      changes.set(k, previous);
    }
  } catch (e) {
    for (const [key, old] of [...changes].reverse()) {
      if (old === null) storage.removeItem(key);
      else storage.setItem(key, old);
    }
    throw e;
  }
}
