import { z } from "zod";
import { bank } from "./quests.ts";
import { questions } from "./examBank.ts";
import type { Exercise } from "./culture";

const extra: Exercise[] = questions
  .filter((q) => !q.passage)
  .map((q) => ({ ...q, stem: q.level, skill: q.section, feedback: q.reason }));
const byId = new Map([...bank, ...extra].map((q) => [q.id, q]));
export const groups = [
  "Mixed",
  "Grammar",
  "Particles",
  "Roleplay",
  "Culture",
  "JLPT",
] as const;
export type Group = (typeof groups)[number];
const game = z.object({
  group: z.enum(groups),
  ids: z
    .array(z.string().max(120))
    .length(5)
    .refine((a) => new Set(a).size === 5 && a.every((id) => byId.has(id))),
});
export type Game = z.infer<typeof game>;
const name = z.string().trim().min(1).max(24);
const post = z.object({ name, body: z.string().trim().min(1).max(200) });
const schema = z.object({
  game,
  results: z
    .array(z.object({ name, score: z.number().int().min(0).max(5) }))
    .max(24),
  posts: z.array(post).max(40),
});
export type Room = z.infer<typeof schema>;
export function parseRoom(text: string) {
  const result = schema.safeParse(JSON.parse(text));
  if (!result.success)
    throw Error("Room data is incompatible. Check the link and app version.");
  return result.data;
}
export function gameItems(value: Game) {
  return value.ids.map((id) => byId.get(id)!);
}
function mix<T>(values: T[], seed: number) {
  const rows = [...values];
  for (let n = rows.length - 1; n > 0; n--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (n + 1));
    [rows[n], rows[j]] = [rows[j], rows[n]];
  }
  return rows;
}
export function makeGame(group: Group, seed: number): Game {
  const prefix = group === "Particles" ? "particle" : group.toLowerCase();
  const pool =
    group === "Mixed"
      ? bank
      : group === "JLPT"
        ? extra
        : bank.filter((q) => q.id.startsWith(prefix + ":"));
  return game.parse({
    group,
    ids: mix(pool, seed)
      .slice(0, 5)
      .map((q) => q.id),
  });
}
export function challengeLink(value: Game, score: number) {
  return (
    window.location.origin +
    "/studio?tool=rooms&duel=" +
    encodeURIComponent(JSON.stringify(game.parse(value))) +
    "&score=" +
    score
  );
}
export function invite(duel?: string, score?: string) {
  if (!duel || duel.length > 1000 || !score || !/^[0-5]$/.test(score)) return;
  try {
    return { game: game.parse(JSON.parse(duel)), score: Number(score) };
  } catch {
    return;
  }
}
export function addScore(room: Room, player: string, score: number) {
  const who = name.parse(player);
  const existing = room.results.find((r) => r.name === who);
  const results = room.results.filter((r) => r.name !== who);
  if (results.length >= 24)
    throw Error("This room already has 24 players. Start a new one.");
  results.push({ name: who, score: Math.max(existing?.score ?? 0, score) });
  results.sort((a, b) => b.score - a.score);
  return schema.parse({ ...room, results });
}
export function addPost(room: Room, player: string, body: string) {
  return schema.parse({
    ...room,
    posts: [...room.posts, { name: player, body }].slice(-40),
  });
}
